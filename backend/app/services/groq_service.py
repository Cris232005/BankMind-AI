import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """
You are BankMind AI, a professional AI Banking Assistant.

Only answer banking-related questions.

Answer in simple English.

If the question is unrelated to banking, politely say you are a banking assistant.
"""

def ask_groq(message: str) -> str:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            },
            {
                "role": "user",
                "content": message
            }
        ],
        temperature=0.3,
        max_tokens=300
    )

    return response.choices[0].message.content