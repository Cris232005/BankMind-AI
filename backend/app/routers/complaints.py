from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/v1/complaints", tags=["Complaints"])


class ComplaintCreate(BaseModel):
    category: str
    description: str


class ComplaintResponse(BaseModel):
    id: int
    category: str
    description: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


@router.post("", response_model=ComplaintResponse, status_code=201)
def create_complaint(payload: ComplaintCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    complaint = Complaint(user_id=current_user.id, category=payload.category, description=payload.description)
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("", response_model=list[ComplaintResponse])
def list_complaints(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Complaint).filter(Complaint.user_id == current_user.id).order_by(Complaint.created_at.desc()).all()
