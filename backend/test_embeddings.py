
from services.embedding_service import generate_embeddings

sample_chunks = [
    "Java is a programming language.",
    "Python is used for machine learning.",
    "The weather is sunny today."
]

embeddings = generate_embeddings(sample_chunks)

print("Number of embeddings:", len(embeddings))

print("Embedding dimensions:", embeddings.shape[1])

print("First vector preview:", embeddings[0][:5])
