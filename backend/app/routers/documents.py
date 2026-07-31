import io
import json
import re

import easyocr
import numpy as np
from fastapi import APIRouter, Depends, File, Form, UploadFile
from PIL import Image
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.document_verification import DocumentVerification
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/v1/documents", tags=["Documents"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/jpg", "application/pdf"}

_reader = None


def get_reader():
    global _reader
    if _reader is None:
        _reader = easyocr.Reader(["en"], gpu=False)
    return _reader


NOISE_PHRASES = [
    "scanned with anyscanner", "anyscanner", "scanned by", "free scanner",
    "camscanner", "adobe scan", "microsoft lens", "tiny scanner",
]


def clean_text(text: str) -> str:
    lines = []
    for line in text.splitlines():
        low = line.strip().lower()
        if not low:
            continue
        if any(noise in low for noise in NOISE_PHRASES):
            continue
        lines.append(line.strip())
    return "\n".join(lines)


def extract_text(content: bytes, content_type: str) -> str:
    if content_type == "application/pdf":
        try:
            import fitz
            doc = fitz.open(stream=content, filetype="pdf")
            return clean_text("\n".join(page.get_text() for page in doc))
        except Exception:
            return ""
    image = Image.open(io.BytesIO(content)).convert("RGB")
    arr = np.array(image)
    results = get_reader().readtext(arr, detail=0)
    return clean_text("\n".join(results))


def parse_aadhaar(text: str) -> dict:
    extracted = {}
    lines = [l.strip() for l in text.splitlines() if l.strip()]

    # Aadhaar number: 12 digits in groups
    aadhaar = re.search(r"\b(\d{4}\s?\d{4}\s?\d{4})\b", text)
    if aadhaar:
        extracted["Aadhaar"] = aadhaar.group(1)

    # DOB
    dob = re.search(r"\b(\d{2}[\/\-]\d{2}[\/\-]\d{4})\b", text)
    if dob:
        extracted["DOB"] = dob.group(1)

    # Gender
    if re.search(r"\bMALE\b", text, re.IGNORECASE):
        extracted["Gender"] = "Male"
    elif re.search(r"\bFEMALE\b", text, re.IGNORECASE):
        extracted["Gender"] = "Female"

    # Name: usually the line before DOB or after "Name"
    name_match = re.search(r"(?:Name[:\s]+)([A-Z][a-zA-Z\s]+)", text)
    if name_match:
        extracted["Name"] = name_match.group(1).strip()
    elif len(lines) >= 2:
        for line in lines:
            if re.match(r"^[A-Z][a-z]+(?: [A-Z][a-z]+)+$", line):
                extracted["Name"] = line
                break

    return extracted


def parse_pan(text: str) -> dict:
    extracted = {}

    pan = re.search(r"\b([A-Z]{5}[0-9]{4}[A-Z])\b", text)
    if pan:
        extracted["PAN"] = pan.group(1)

    dob = re.search(r"\b(\d{2}[\/\-]\d{2}[\/\-]\d{4})\b", text)
    if dob:
        extracted["DOB"] = dob.group(1)

    name_match = re.search(r"(?:Name[:\s]+)([A-Z][a-zA-Z\s]+)", text)
    if name_match:
        extracted["Name"] = name_match.group(1).strip()
    else:
        lines = [l.strip() for l in text.splitlines() if l.strip()]
        for line in lines:
            if re.match(r"^[A-Z][a-z]+(?: [A-Z][a-z]+)+$", line):
                extracted["Name"] = line
                break

    father_match = re.search(r"(?:Father['\s]*s?\s*Name[:\s]+)([A-Z][a-zA-Z\s]+)", text, re.IGNORECASE)
    if father_match:
        extracted["Father's Name"] = father_match.group(1).strip()

    return extracted


def parse_salary_slip(text: str) -> dict:
    extracted = {}

    name_match = re.search(r"(?:Employee\s*Name|Name)[:\s]+([A-Za-z\s]+)", text, re.IGNORECASE)
    if name_match:
        extracted["Employee Name"] = name_match.group(1).strip()

    emp_id = re.search(r"(?:Employee\s*ID|Emp\s*ID|EMP)[:\s]+([A-Z0-9]+)", text, re.IGNORECASE)
    if emp_id:
        extracted["Employee ID"] = emp_id.group(1).strip()

    month_match = re.search(r"(?:Month|Pay\s*Period|Salary\s*Month)[:\s]+([A-Za-z]+\s*\d{4})", text, re.IGNORECASE)
    if month_match:
        extracted["Month"] = month_match.group(1).strip()

    gross = re.search(r"(?:Gross\s*(?:Salary|Pay|Earnings))[:\s]+(?:Rs\.?|₹)?\s*([\d,]+)", text, re.IGNORECASE)
    if gross:
        extracted["Gross Salary"] = "₹" + gross.group(1)

    net = re.search(r"(?:Net\s*(?:Salary|Pay|Take\s*Home))[:\s]+(?:Rs\.?|₹)?\s*([\d,]+)", text, re.IGNORECASE)
    if net:
        extracted["Net Salary"] = "₹" + net.group(1)

    pf = re.search(r"(?:PF|Provident\s*Fund)[:\s]+(?:Rs\.?|₹)?\s*([\d,]+)", text, re.IGNORECASE)
    if pf:
        extracted["PF Deduction"] = "₹" + pf.group(1)

    return extracted


def parse_bank_statement(text: str) -> dict:
    extracted = {}

    acc = re.search(r"(?:Account\s*(?:No|Number|#))[:\s]+([X\d\s]+)", text, re.IGNORECASE)
    if acc:
        extracted["Account No"] = acc.group(1).strip()

    ifsc = re.search(r"\b([A-Z]{4}0[A-Z0-9]{6})\b", text)
    if ifsc:
        extracted["IFSC Code"] = ifsc.group(1)

    name_match = re.search(r"(?:Account\s*Holder|Name)[:\s]+([A-Za-z\s]+)", text, re.IGNORECASE)
    if name_match:
        extracted["Account Holder"] = name_match.group(1).strip()

    opening = re.search(r"(?:Opening\s*Balance)[:\s]+(?:Rs\.?|₹)?\s*([\d,]+\.?\d*)", text, re.IGNORECASE)
    if opening:
        extracted["Opening Balance"] = "₹" + opening.group(1)

    closing = re.search(r"(?:Closing\s*Balance)[:\s]+(?:Rs\.?|₹)?\s*([\d,]+\.?\d*)", text, re.IGNORECASE)
    if closing:
        extracted["Closing Balance"] = "₹" + closing.group(1)

    period = re.search(r"(?:Statement\s*Period|Period)[:\s]+(.+?)(?:\n|$)", text, re.IGNORECASE)
    if period:
        extracted["Period"] = period.group(1).strip()

    return extracted


PARSERS = {
    "aadhaar": parse_aadhaar,
    "pan": parse_pan,
    "salary_slip": parse_salary_slip,
    "bank_statement": parse_bank_statement,
}


@router.post("/verify")
async def verify_document(
    doc_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        return {"verified": False, "message": "Unsupported file type. Please upload a JPG, PNG, or PDF."}

    content = await file.read()
    if len(content) < 500:
        return {"verified": False, "message": "File appears to be empty or too small."}

    try:
        text = extract_text(content, file.content_type)
    except Exception as e:
        return {"verified": False, "message": f"Could not read file: {str(e)}"}

    if not text.strip():
        db.add(DocumentVerification(user_id=current_user.id, doc_type=doc_type, filename=file.filename or "", verified=False, extracted_fields="{}"))
        db.commit()
        return {"verified": False, "message": "No readable text found. The image may be blurry, watermarked, or low quality. Please upload a clearer scan."}

    parser = PARSERS.get(doc_type)
    extracted = parser(text) if parser else {}

    if not extracted:
        db.add(DocumentVerification(user_id=current_user.id, doc_type=doc_type, filename=file.filename or "", verified=False, extracted_fields="{}"))
        db.commit()
        return {"verified": False, "message": f"Could not extract required fields from the {doc_type.replace('_', ' ')}. Please upload a clearer, unobstructed scan without watermarks."}

    db.add(DocumentVerification(user_id=current_user.id, doc_type=doc_type, filename=file.filename or "", verified=True, extracted_fields=json.dumps(extracted)))
    db.commit()

    return {"verified": True, "doc_type": doc_type, "extracted": extracted}
