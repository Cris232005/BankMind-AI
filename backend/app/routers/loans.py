import os
import pickle
import numpy as np
from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/v1/loans", tags=["Loans"])

_model = None
_encoder = None
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "services")


def _load():
    global _model, _encoder
    if _model is None:
        with open(os.path.join(MODEL_DIR, "loan_model.pkl"), "rb") as f:
            _model = pickle.load(f)
    if _encoder is None:
        with open(os.path.join(MODEL_DIR, "loan_encoder.pkl"), "rb") as f:
            _encoder = pickle.load(f)


class LoanRequest(BaseModel):
    loan_amount: float
    tenure_months: int
    monthly_income: float
    employment_type: str = "salaried"


class LoanResponse(BaseModel):
    eligible: bool
    message: str
    max_amount: float | None = None
    confidence: float | None = None


@router.post("/predict", response_model=LoanResponse)
def predict_loan(payload: LoanRequest, current_user: User = Depends(get_current_user)) -> LoanResponse:
    _load()

    multiplier_map = {"salaried": 60, "self_employed": 48, "business": 54}
    multiplier = multiplier_map.get(payload.employment_type, 48)
    max_amount = round(payload.monthly_income * multiplier)

    r = (8.5 / 12) / 100
    n = payload.tenure_months
    emi = (payload.loan_amount * r * (1 + r) ** n) / ((1 + r) ** n - 1) if n > 0 else 0
    emi_ratio = emi / payload.monthly_income if payload.monthly_income > 0 else 1

    try:
        emp_types = list(_encoder.classes_)
        emp_type = payload.employment_type if payload.employment_type in emp_types else "salaried"
        emp_enc = float(_encoder.transform([emp_type])[0])
    except Exception:
        emp_enc = 0.0

    features = np.array([[payload.monthly_income, payload.loan_amount, payload.tenure_months, emp_enc, emi, emi_ratio]])
    prediction = _model.predict(features)[0]
    proba = _model.predict_proba(features)[0]
    confidence = round(float(proba[int(prediction)]) * 100, 1)

    if prediction == 1:
        return LoanResponse(
            eligible=True,
            message=f"Congratulations! You are eligible. Estimated EMI: ₹{round(emi):,}/month.",
            max_amount=max_amount,
            confidence=confidence,
        )
    else:
        if payload.loan_amount > max_amount:
            reason = f"Requested amount exceeds your maximum eligible limit of ₹{max_amount:,}."
        elif emi_ratio > 0.5:
            reason = f"EMI would be {round(emi_ratio * 100)}% of your income, exceeding the 50% limit."
        elif payload.monthly_income < 15000:
            reason = "Minimum monthly income of ₹15,000 is required."
        else:
            reason = "Based on your profile, you do not qualify for this loan at this time."
        return LoanResponse(eligible=False, message=reason, max_amount=max_amount, confidence=confidence)
