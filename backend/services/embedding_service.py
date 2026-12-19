
import os
import voyageai
from dotenv import load_dotenv

load_dotenv()

client = voyageai.Client(
    api_key=os.getenv("VOYAGE_API_KEY")
)

MODEL_NAME = "voyage-4-lite"

def generate_embeddings(text_chunks, input_type="document"):
    if not text_chunks:
        return []

    result = client.embed(
        texts=text_chunks,
        model=MODEL_NAME,
        input_type=input_type
    )

    return result.embeddings
