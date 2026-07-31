from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.services.groq_service import ask_groq
from app.models.user import User
from app.routers.auth import get_current_user
from app.services.training_data import INTENT_REPLIES

router = APIRouter(prefix="/api/v1/chat", tags=["Chat"])

DEFAULT = "I didn't quite understand that. You can ask me about your balance, loans, EMI, transactions, fraud alerts, documents, complaints, or credit score."


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str


# @router.post("", response_model=ChatResponse)
# def chat(payload: ChatRequest, current_user: User = Depends(get_current_user)) -> ChatResponse:
#     from app.services.chatbot import is_model_ready, predict_intent

#     # if is_model_ready():
#     #     intent = predict_intent(payload.message)
#     #     reply = INTENT_REPLIES.get(intent, DEFAULT) if intent else DEFAULT
#     if is_model_ready():
#     intent = predict_intent(payload.message)

#     if intent:
#         reply = INTENT_REPLIES.get(intent, DEFAULT)
#     else:
#         reply = ask_gemini(payload.message)
#     else:
#         reply = "The AI model is not trained yet. Please run the training script first."

#     return ChatResponse(response=reply)


# @router.post("", response_model=ChatResponse)
# def chat(payload: ChatRequest, current_user: User = Depends(get_current_user)) -> ChatResponse:

@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    from app.services.chatbot import is_model_ready, predict_intent

    if not is_model_ready():
        return ChatResponse(
            response="The AI model is not trained yet. Please run the training script first."
        )

    message = payload.message.lower()
    intent = predict_intent(payload.message)

    # Questions that should go to Groq
    question_words = (
        "what", "how", "why", "when", "where", "who",
        "which", "can", "could", "should", "do", "does",
        "is", "are", "will", "would", "difference", "explain"
    )

    if message.startswith(question_words) or "?" in message:
        reply = ask_groq(payload.message)

    elif intent:
        reply = INTENT_REPLIES.get(intent, DEFAULT)

    else:
        reply = ask_groq(payload.message)

    return ChatResponse(response=reply)