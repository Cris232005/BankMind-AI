import os
import pickle
import numpy as np
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.fraud_report import FraudReport
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/v1/fraud", tags=["Fraud"])

_model = None
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "services")

HIGH_RISK_KEYWORDS = [
    "unknown", "foreign", "international", "crypto", "bitcoin", "wire transfer",
    "western union", "moneygram", "offshore", "casino", "gambling", "lottery",
    "prize", "gift card", "reload", "untraceable",
]
HIGH_RISK_LOCATIONS = [
    "nigeria", "ghana", "cameroon", "unknown", "foreign", "international",
    "pakistan", "north korea", "iran",
]


def _load():
    global _model
    if _model is None:
        with open(os.path.join(MODEL_DIR, "fraud_model.pkl"), "rb") as f:
            _model = pickle.load(f)


class FraudRequest(BaseModel):
    amount: float
    merchant: str
    location: str = ""
    time: str = ""


class FraudResponse(BaseModel):
    is_fraud: bool
    confidence: float
    risk_level: str
    message: str


@router.post("/detect", response_model=FraudResponse)
def detect_fraud(payload: FraudRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> FraudResponse:
    try:
        _load()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fraud model load error: {str(e)}")

    merchant_lower = payload.merchant.lower()
    location_lower = payload.location.lower()

    merchant_risk = 1.0 if any(k in merchant_lower for k in HIGH_RISK_KEYWORDS) else 0.0
    location_risk = 1.0 if any(loc in location_lower for loc in HIGH_RISK_LOCATIONS) else 0.0

    hour = 12
    if payload.time:
        try:
            t = payload.time.strip()
            if "T" in t:
                # Standard datetime-local: 2026-07-22T02:42
                hour = int(t.split("T")[1].split(":")[0])
            elif " " in t:
                # e.g. "22-07-2026 02:42 AM"
                parts = t.split()
                time_part = parts[1]
                ampm = parts[2].upper() if len(parts) > 2 else ""
                h = int(time_part.split(":")[0])
                if ampm == "PM" and h != 12:
                    h += 12
                elif ampm == "AM" and h == 12:
                    h = 0
                hour = h
            elif ":" in t:
                hour = int(t.split(":")[0])
        except Exception:
            hour = 12

    amount_log = float(np.log1p(payload.amount))
    is_night = 1.0 if 0 <= hour < 5 else 0.0
    is_large = 1.0 if payload.amount > 50000 else 0.0
    risk_combo = merchant_risk + location_risk

    features = np.array([[amount_log, float(hour), merchant_risk, location_risk, is_night, is_large, risk_combo]])

    prediction = _model.predict(features)[0]
    proba = _model.predict_proba(features)[0]
    fraud_proba = round(float(proba[1]), 2)

    is_fraud = bool(prediction == 1)

    if fraud_proba >= 0.7:
        risk_level = "High"
        msg = f"High fraud risk detected ({round(fraud_proba * 100)}%). We strongly recommend blocking this transaction."
    elif fraud_proba >= 0.4:
        risk_level = "Medium"
        is_fraud = True
        msg = f"Suspicious transaction detected ({round(fraud_proba * 100)}% risk). Please verify before proceeding."
    else:
        risk_level = "Low"
        is_fraud = False
        msg = f"No significant fraud indicators detected ({round(fraud_proba * 100)}% risk). Transaction appears safe."

    db.add(FraudReport(
        user_id=current_user.id,
        amount=payload.amount,
        merchant=payload.merchant,
        location=payload.location,
        time=payload.time,
        is_fraud=is_fraud,
        risk_level=risk_level,
        confidence=fraud_proba,
    ))
    db.commit()

    return FraudResponse(is_fraud=is_fraud, confidence=fraud_proba, risk_level=risk_level, message=msg)
