
from services.retrieval_service import retrieve_relevant_chunks
from services.llm_service import generate_answer

question = "Which model is used for object detection?"

# Step 1: Retrieve relevant chunks
retrieved_chunks = retrieve_relevant_chunks(
    question,
    top_k=3
)

# Step 2: Generate answer using Groq
answer = generate_answer(
    question,
    retrieved_chunks
)

print("\n========== QUESTION ==========")
print(question)

print("\n========== AI ANSWER ==========")
print(answer)

print("\n========== SOURCES ==========")

for chunk in retrieved_chunks:
    print(
        chunk["source"],
        "| Chunk:",
        chunk["chunk_index"]
    )
