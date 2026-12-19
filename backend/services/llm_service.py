
import os
from dotenv import load_dotenv
from groq import Groq

# Load environment variables
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY is missing from .env")

client = Groq(api_key=api_key)

MODEL_NAME = "openai/gpt-oss-120b"

def generate_answer(question, retrieved_chunks):

    # Combine retrieved chunks into context
    context = ""

    for index, chunk in enumerate(retrieved_chunks, start=1):
        context += f"""
        Context {index}:
        {chunk['text']}
        Source: {chunk['source']}
        """

    # Send context and question to Groq
    completion = client.chat.completions.create(

        model=MODEL_NAME,

        messages=[
            {
                "role": "system",
                "content": """
                You are an AI Knowledge Assistant.

                Answer questions using only the
                provided context.

                If the answer is not available in
                the context, clearly say that you
                could not find the answer in the
                uploaded documents.

                Do not invent information.
                """
            },
            {
                "role": "user",
                "content": f"""
                Context:
                {context}

                Question:
                {question}

                Provide a clear and concise answer.
                """
            }
        ],

        temperature=0.2
    )

    return completion.choices[0].message.content
