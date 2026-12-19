
import os
import shutil
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.pdf_processor import extract_text_from_pdf
from services.text_chunker import split_text
from services.embedding_service import generate_embeddings
from services.vector_store import store_embeddings
from services.retrieval_service import retrieve_relevant_chunks
from services.llm_service import generate_answer

# Load environment variables
load_dotenv()

# App configuration
app = FastAPI(
    title="AI Knowledge Assistant",
    description="RAG-based PDF Question Answering System",
    version="1.0.0"
)

# CORS configuration
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    frontend_url
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(allowed_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# Request model
class ChatRequest(BaseModel):
    question: str


# Home endpoint
@app.get("/")
def home():
    return {
        "success": True,
        "message": "AI Knowledge Assistant API is running"
    }


# Health endpoint
@app.get("/health")
def health():
    return {
        "success": True,
        "status": "healthy"
    }


# PDF upload endpoint
@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    safe_filename = Path(file.filename).name
    file_path = UPLOAD_DIR / safe_filename

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text
        extracted_text = extract_text_from_pdf(str(file_path))

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in PDF"
            )

        # Split into chunks
        chunks = split_text(extracted_text)

        embeddings = generate_embeddings(
            chunks,
            input_type="document"
        )
        # Store in ChromaDB
        stored_count = store_embeddings(
            chunks,
            embeddings,
            safe_filename
        )

        return {
            "success": True,
            "message": "PDF uploaded and processed successfully",
            "filename": safe_filename,
            "chunks": stored_count,
            "characters": len(extracted_text)
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"PDF processing failed: {str(e)}"
        )

    finally:
        await file.close()


# Chat endpoint
@app.post("/chat")
def chat(request: ChatRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    try:
        # Retrieve relevant chunks
        retrieved_chunks = retrieve_relevant_chunks(question)

        if not retrieved_chunks:
            return {
                "success": True,
                "question": question,
                "answer": "I could not find relevant information in the uploaded documents.",
                "sources": []
            }

        # Generate answer using Groq
        answer = generate_answer(
            question,
            retrieved_chunks
        )

        # Prepare source information
        sources = [
            {
                "filename": chunk["source"],
                "chunk_index": chunk["chunk_index"]
            }
            for chunk in retrieved_chunks
        ]

        return {
            "success": True,
            "question": question,
            "answer": answer,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Chat processing failed: {str(e)}"
        )
