
from services.embedding_service import generate_embeddings
from services.vector_store import store_embeddings, collection

chunks = [
    "Java is a programming language.",
    "Python is used for machine learning.",
    "React is a JavaScript frontend library."
]

# Generate embeddings
embeddings = generate_embeddings(chunks)

# Store in ChromaDB
total = store_embeddings(
    chunks,
    embeddings,
    "sample.pdf"
)

print("Stored chunks:", total)
print("Total records in database:", collection.count())
