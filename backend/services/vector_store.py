
import chromadb

# Create persistent ChromaDB storage
client = chromadb.PersistentClient(
    path="./chroma_db"
)

# Create or access our collection
collection = client.get_or_create_collection(
    name="knowledge_base",
    metadata={"hnsw:space": "cosine"}
)


def store_embeddings(text_chunks, embeddings, filename):

    ids = [
        f"{filename}_chunk_{i}"
        for i in range(len(text_chunks))
    ]

    metadatas = [
        {
            "source": filename,
            "chunk_index": i
        }
        for i in range(len(text_chunks))
    ]

    collection.upsert(
        ids=ids,
        documents=text_chunks,
        embeddings=embeddings.tolist(),
        metadatas=metadatas
    )

    return len(ids)
