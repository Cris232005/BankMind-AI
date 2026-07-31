from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.database.session import Base, engine, ensure_database
from app.models.user import User  # noqa: F401
from app.models.complaint import Complaint  # noqa: F401
from app.models.fraud_report import FraudReport  # noqa: F401
from app.models.document_verification import DocumentVerification  # noqa: F401
from app.routers.auth import router as auth_router
from app.routers.chat import router as chat_router
from app.routers.loans import router as loans_router
from app.routers.documents import router as documents_router
from app.routers.complaints import router as complaints_router
from app.routers.fraud import router as fraud_router
from app.routers.admin import router as admin_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_database()
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title=settings.APP_NAME, version="0.4.0", lifespan=lifespan)
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(loans_router)
app.include_router(documents_router)
app.include_router(complaints_router)
app.include_router(fraud_router)
app.include_router(admin_router)


@app.get("/health", tags=["System"])
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "bankmind-api"}


@app.get("/", tags=["System"])
async def root() -> dict[str, str]:
    return {"message": "BankMind AI API is running", "docs": "/docs"}
