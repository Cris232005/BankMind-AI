from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user


class UserAdminResponse(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    is_admin: bool
    created_at: str

    class Config:
        from_attributes = True


class StatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_complaints: int
    open_complaints: int
    resolved_complaints: int


@router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return StatsResponse(
        total_users=db.query(User).count(),
        active_users=db.query(User).filter(User.is_active == True).count(),
        total_complaints=db.query(Complaint).count(),
        open_complaints=db.query(Complaint).filter(Complaint.status == "open").count(),
        resolved_complaints=db.query(Complaint).filter(Complaint.status == "resolved").count(),
    )


@router.get("/users", response_model=list[UserAdminResponse])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserAdminResponse(
        id=u.id, email=u.email, full_name=u.full_name,
        is_active=u.is_active, is_admin=u.is_admin,
        created_at=u.created_at.strftime("%d %b %Y")
    ) for u in users]


@router.patch("/users/{user_id}/toggle-active")
def toggle_user_active(user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    user.is_active = not user.is_active
    db.commit()
    return {"id": user.id, "is_active": user.is_active}


@router.get("/complaints", response_model=list)
def list_all_complaints(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    rows = db.query(Complaint, User).join(User, Complaint.user_id == User.id).order_by(Complaint.created_at.desc()).all()
    return [{"id": c.id, "user": u.full_name, "email": u.email, "category": c.category,
             "description": c.description, "status": c.status,
             "created_at": c.created_at.strftime("%d %b %Y")} for c, u in rows]


@router.patch("/complaints/{complaint_id}/status")
def update_complaint_status(complaint_id: int, payload: dict, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.status = payload.get("status", complaint.status)
    db.commit()
    return {"id": complaint.id, "status": complaint.status}


@router.get("/fraud-reports", response_model=list)
def list_fraud_reports(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    from app.models.fraud_report import FraudReport
    rows = db.query(FraudReport, User).join(User, FraudReport.user_id == User.id).order_by(FraudReport.created_at.desc()).all()
    return [{"id": r.id, "user": u.full_name, "email": u.email, "amount": r.amount,
             "merchant": r.merchant, "location": r.location, "is_fraud": r.is_fraud,
             "risk_level": r.risk_level, "confidence": r.confidence,
             "created_at": r.created_at.strftime("%d %b %Y, %I:%M %p")} for r, u in rows]


@router.get("/document-verifications", response_model=list)
def list_document_verifications(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    import json
    from app.models.document_verification import DocumentVerification
    rows = db.query(DocumentVerification, User).join(User, DocumentVerification.user_id == User.id).order_by(DocumentVerification.created_at.desc()).all()
    return [{"id": d.id, "user": u.full_name, "email": u.email, "doc_type": d.doc_type,
             "filename": d.filename, "verified": d.verified,
             "extracted_fields": json.loads(d.extracted_fields or "{}"),
             "created_at": d.created_at.strftime("%d %b %Y, %I:%M %p")} for d, u in rows]
