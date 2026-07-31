import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """
You are BankMind AI, a professional AI Banking Assistant.

Only answer banking-related questions.

Examples:
- Savings Account
- Current Account
- NEFT
- RTGS
- IMPS
- Loans
- EMI
- Credit Score
- Debit Card
- Credit Card
- Banking Security

If the question is unrelated to banking, politely say you only assist with banking.
"""
def ask_gemini(message: str) -> str:
    response = client.models.generate_content(
       model="gemini-2.5-pro",
        contents=message
    )

    return response.text