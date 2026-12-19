
from services.retrieval_service import retrieve_relevant_chunks

question = "Which model is used for object detection?"

results = retrieve_relevant_chunks(question, top_k=3)

print("\n========== USER QUESTION ==========")
print(question)

print("\n========== RETRIEVED CHUNKS ==========")

for index, result in enumerate(results, start=1):

    print(f"\nResult {index}")
    print("Source:", result["source"])
    print("Chunk Index:", result["chunk_index"])
    print("Distance:", result["distance"])
    print("Text:", result["text"])
