
from services.embedding_service import generate_embeddings
from services.vector_store import collection


def retrieve_relevant_chunks(question, top_k=3):

    # Step 1: Convert question into embedding
    question_embedding = generate_embeddings(
        [question],
        input_type="query"
    )

    # Step 2: Search ChromaDB
    results = collection.query(
        query_embeddings=question_embedding,
        n_results=top_k
    )

    # Step 3: Extract retrieved information
    retrieved_chunks = results["documents"][0]
    retrieved_metadata = results["metadatas"][0]
    distances = results["distances"][0]

    # Step 4: Prepare results
    retrieved_data = []

    for chunk, metadata, distance in zip(
        retrieved_chunks,
        retrieved_metadata,
        distances
    ):
        retrieved_data.append({
            "text": chunk,
            "source": metadata["source"],
            "chunk_index": metadata["chunk_index"],
            "distance": distance
        })

    return retrieved_data
