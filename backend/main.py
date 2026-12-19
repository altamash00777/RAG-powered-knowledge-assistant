
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from services.pdf_processor import extract_text_from_pdf
from services.text_chunker import split_text
from services.embedding_service import generate_embeddings
from services.vector_store import store_embeddings, collection
from services.retrieval_service import retrieve_relevant_chunks
from services.llm_service import generate_answer
from fastapi.middleware.cors import CORSMiddleware

import shutil
import os

app = FastAPI(
    title="AI Knowledge Assistant",
    description="A basic RAG application",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# Request schema for chat API
class ChatRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return {
        "message": "AI Knowledge Assistant API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    extracted_text = extract_text_from_pdf(file_path)

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in PDF"
        )

    chunks = split_text(extracted_text)

    embeddings = generate_embeddings(chunks)

    total_stored = store_embeddings(
        chunks,
        embeddings,
        file.filename
    )

    return {
        "message": "PDF processed and stored successfully",
        "filename": file.filename,
        "total_characters": len(extracted_text),
        "total_chunks": len(chunks),
        "total_embeddings": len(embeddings),
        "stored_chunks": total_stored,
        "database_total_records": collection.count()
    }


# Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    try:

        # Step 1: Retrieve relevant chunks
        retrieved_chunks = retrieve_relevant_chunks(
            question,
            top_k=3
        )

        if not retrieved_chunks:
            return {
                "question": question,
                "answer": "No relevant information found in the uploaded documents.",
                "sources": []
            }

        # Step 2: Generate answer
        answer = generate_answer(
            question,
            retrieved_chunks
        )

        # Step 3: Prepare source information
        sources = []

        for chunk in retrieved_chunks:

            sources.append({
                "filename": chunk["source"],
                "chunk_index": chunk["chunk_index"]
            })

        return {
            "question": question,
            "answer": answer,
            "sources": sources
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"RAG processing failed: {str(error)}"
        )
