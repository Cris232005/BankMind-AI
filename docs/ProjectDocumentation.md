# BankMind AI — Project Documentation

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [How the Project Works](#4-how-the-project-works)
5. [Authentication System](#5-authentication-system)
6. [User Dashboard](#6-user-dashboard)
7. [Admin Dashboard](#7-admin-dashboard)
8. [Where AI Works & How](#8-where-ai-works--how)
   - [AI Chatbot](#81-ai-chatbot--bankmind-ai-assistant)
   - [Loan Eligibility AI](#82-loan-eligibility-ai)
   - [Document OCR AI](#83-document-ocr-ai)
   - [Fraud Detection AI](#84-fraud-detection-ai)
9. [Database Design](#9-database-design)
10. [API Endpoints](#10-api-endpoints)
11. [Running the Project](#11-running-the-project)

---

## 1. Project Overview

BankMind AI is a full-stack AI-powered banking web application that simulates a modern digital bank. It provides customers with intelligent banking services and gives administrators a powerful dashboard to manage users, loans, documents, complaints, and fraud alerts — all powered by AI.

**Core idea:** Replace traditional banking interfaces with AI-driven features that can understand natural language, verify documents automatically, detect fraud in real time, and predict loan eligibility — all without human intervention.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v3, Framer Motion, Recharts, Lucide Icons |
| Backend | FastAPI (Python), SQLAlchemy ORM, Pydantic |
| Database | MySQL 8 |
| AI — Chatbot | Sentence Transformers (`all-MiniLM-L6-v2`) + Scikit-learn Logistic Regression |
| AI — OCR | EasyOCR + PyMuPDF (fitz) |
| AI — Fraud | Rule-based scoring engine |
| AI — Loans | Rule-based financial eligibility engine |
| Auth | JWT (JSON Web Tokens) via `python-jose`, passwords hashed with `bcrypt` |
| Styling | Tailwind CSS (admin), Custom CSS (user dashboard) |

---

## 3. Project Structure

```
BankMind-AI/
├── backend/
│   └── app/
│       ├── config/         → Environment settings
│       ├── database/       → DB session and connection
│       ├── models/         → SQLAlchemy DB table models
│       ├── routers/        → All API route handlers
│       ├── schemas/        → Pydantic request/response schemas
│       ├── services/       → AI services (chatbot, security)
│       └── main.py         → FastAPI app entry point
├── frontend/
│   └── src/
│       ├── components/admin/   → Reusable admin UI components
│       ├── pages/admin/        → All 8 admin pages
│       ├── App.jsx             → User dashboard (all user pages)
│       ├── AdminApp.jsx        → Admin dashboard shell
│       ├── AuthScreen.jsx      → Login / Register / Forgot Password
│       └── main.jsx            → React entry point
├── database/
│   └── init.sql            → Initial DB setup script
└── docs/
    └── ProjectDocumentation.md
```

---

## 4. How the Project Works

### Overall Flow

```
User opens browser (localhost:5173)
        ↓
AuthScreen — Login or Register
        ↓
JWT token issued by backend
        ↓
Is user admin?
   ├── YES → AdminApp (Admin Dashboard)
   └── NO  → App (User Dashboard)
```

### Request Flow (every API call)

```
React Frontend
    ↓  HTTP request with JWT token in Authorization header
FastAPI Backend (localhost:8000)
    ↓  Token verified → user identity confirmed
Router Handler
    ↓  Business logic / AI processing
SQLAlchemy ORM
    ↓  Read/Write
MySQL Database
    ↓  Result returned
JSON Response → Frontend renders result
```

---

## 5. Authentication System

**File:** `backend/app/routers/auth.py`

### How it works

1. **Register** — User submits name, email, password. Password is hashed using `bcrypt` and stored. A JWT token is returned immediately.
2. **Login** — Email and password verified. If correct, a JWT token is issued (expires in 7 days).
3. **Token** — Every protected API call must include the token in the header: `Authorization: Bearer <token>`
4. **Session** — Token and user info are stored in `localStorage` under the key `bankmind_session`.
5. **Admin check** — The `is_admin` field in the users table determines if the user sees the admin dashboard or user dashboard.

### Security
- Passwords are never stored in plain text — only bcrypt hashes
- JWT tokens are signed with a secret key from `.env`
- All routes except `/register` and `/login` require a valid token

---

## 6. User Dashboard

**File:** `frontend/src/App.jsx`

The user dashboard has 7 pages:

| Page | What it does |
|---|---|
| Overview | Shows balance, credit score, active loan, recent transactions, AI insight |
| AI Assistant | Chat with BankMind AI chatbot |
| Loans | Check loan eligibility by entering income and loan details |
| EMI Calculator | Calculate monthly EMI, total interest, total payment (client-side, no API) |
| Documents | Upload Aadhaar, PAN, salary slip, or bank statement for OCR verification |
| Complaints | Raise a complaint and track its status |
| Fraud Centre | Analyse a suspicious transaction for fraud risk |

---

## 7. Admin Dashboard

**File:** `frontend/src/AdminApp.jsx`

The admin dashboard has 8 pages, all accessible only to users with `is_admin = 1`:

| Page | What it does | Data Source |
|---|---|---|
| Dashboard | Platform overview — stats, loan trend chart, recent activity, AI insights | Real DB stats |
| Loan Applications | View all loan requests with details and AI recommendation | Mock data |
| Document Verification | View all user document uploads with extracted fields | Real DB |
| Complaint Management | View, filter, and update status of all complaints | Real DB |
| Fraud Centre | View all fraud detection reports submitted by users | Real DB |
| Customers | View all registered users, toggle active/inactive | Real DB |
| Analytics | 6 charts — loans, customers, fraud, complaints, documents, approval rate | Mock charts |
| Settings | Admin profile, bank config, AI toggles, password change | UI only |

---

## 8. Where AI Works & How

BankMind AI uses **4 different AI systems**, each serving a different purpose.

---

### 8.1 AI Chatbot — BankMind AI Assistant

**Files:**
- `backend/app/services/chatbot.py` — model loader and predictor
- `backend/app/services/training_data.py` — 200 training examples
- `backend/app/services/train_chatbot.py` — training script
- `backend/app/routers/chat.py` — API endpoint
- `backend/app/services/chatbot_model/` — saved transformer model
- `backend/app/services/classifier.pkl` — saved classifier

#### What it does
The chatbot understands what the user is asking (intent) and replies with a relevant banking answer.

#### How it works — Step by step

```
User types: "How much loan can I get?"
        ↓
Step 1: Text → Embedding
  SentenceTransformer (all-MiniLM-L6-v2) converts the sentence
  into a 384-dimensional vector (a list of numbers that captures meaning)
        ↓
Step 2: Intent Classification
  Logistic Regression classifier predicts which of 10 intents
  the message belongs to. Returns confidence score (0.0 to 1.0)
        ↓
Step 3: Confidence Check
  If confidence < 0.4 → "I didn't understand that" fallback
  If confidence ≥ 0.4 → intent confirmed
        ↓
Step 4: Reply Lookup
  Intent "loan" → returns the pre-written loan reply
        ↓
User sees: "You can check your loan eligibility in the Loans section..."
```

#### 10 Intents the chatbot understands

| Intent | Example questions |
|---|---|
| balance | "What is my account balance?", "How much do I have?" |
| loan | "Can I get a home loan?", "What is the interest rate?" |
| emi | "Calculate my EMI", "How much will I pay monthly?" |
| fraud | "Suspicious transaction", "Block my card" |
| complaint | "I want to raise a complaint", "Transaction failed" |
| document | "Verify my Aadhaar", "Upload PAN card" |
| credit_score | "What is my CIBIL score?", "How to improve credit?" |
| transactions | "Show recent transactions", "My spending history" |
| greeting | "Hello", "Hi BankMind", "Good morning" |
| help | "What can you do?", "How does this work?" |

#### Training the model
The model was trained once by running:
```
python app/services/train_chatbot.py
```
This downloads `all-MiniLM-L6-v2` (~90MB), encodes all 200 training examples, trains a Logistic Regression classifier, and saves both to disk. The model is loaded lazily (only when first request comes in).

---

### 8.2 Loan Eligibility AI

**File:** `backend/app/routers/loans.py`

#### What it does
Predicts whether a user is eligible for a loan based on their income, loan amount, tenure, and employment type.

#### How it works

```
User inputs:
  - Loan amount: ₹5,00,000
  - Tenure: 36 months
  - Monthly income: ₹50,000
  - Employment: Salaried
        ↓
Step 1: Calculate maximum eligible amount
  Salaried multiplier = 60
  Max amount = ₹50,000 × 60 = ₹30,00,000
        ↓
Step 2: Calculate EMI at 8.5% annual interest
  EMI formula: P × r × (1+r)^n / ((1+r)^n - 1)
  EMI = ₹15,760/month
        ↓
Step 3: Check EMI-to-income ratio
  ₹15,760 / ₹50,000 = 31.5% → under 50% limit ✓
        ↓
Step 4: Check minimum income
  ₹50,000 > ₹15,000 minimum ✓
        ↓
Result: ELIGIBLE ✓
  "Congratulations! Estimated EMI: ₹15,760/month"
```

#### Rules applied

| Rule | Condition | Result |
|---|---|---|
| Max amount | Loan > income × multiplier | Not eligible |
| EMI ratio | EMI > 50% of income | Not eligible |
| Min income | Income < ₹15,000/month | Not eligible |
| Employment multiplier | Salaried=60x, Business=54x, Self-employed=48x | Affects max amount |

---

### 8.3 Document OCR AI

**Files:**
- `backend/app/routers/documents.py`

#### What it does
Reads text from uploaded document images or PDFs using OCR (Optical Character Recognition) and extracts key fields like name, Aadhaar number, PAN number, salary, etc.

#### How it works

```
User uploads: Aadhaar card image (JPG)
        ↓
Step 1: Watermark filtering
  Removes lines like "Scanned with AnyScanner", "CamScanner" etc.
        ↓
Step 2: Text extraction
  PDF → PyMuPDF (fitz) extracts text directly
  Image → EasyOCR reads text from pixels using deep learning
        ↓
Step 3: Field parsing (Regex)
  Aadhaar parser looks for:
    - 12-digit number pattern → Aadhaar number
    - DD/MM/YYYY pattern → Date of birth
    - MALE / FEMALE keyword → Gender
    - Capitalized name pattern → Name
        ↓
Step 4: Result
  Fields found → verified: true + extracted fields shown
  Fields not found → verified: false + re-upload message
        ↓
Step 5: Save to DB
  Result saved to document_verifications table
  Admin can see it in Document Verification page
```

#### Supported documents and extracted fields

| Document | Fields Extracted |
|---|---|
| Aadhaar Card | Name, Aadhaar Number, DOB, Gender |
| PAN Card | Name, PAN Number, DOB, Father's Name |
| Salary Slip | Employee Name, Employee ID, Month, Gross Salary, Net Salary, PF |
| Bank Statement | Account Holder, Account No, IFSC Code, Opening Balance, Closing Balance, Period |

#### Why OCR can fail
- Blurry or low resolution image
- Scanner watermarks covering text
- Handwritten documents (OCR works best on printed text)
- Wrong document type selected

---

### 8.4 Fraud Detection AI

**File:** `backend/app/routers/fraud.py`

#### What it does
Analyses a transaction and assigns a fraud risk score based on multiple factors. Returns whether the transaction is safe, suspicious, or high risk.

#### How it works

```
User inputs:
  - Amount: ₹1,50,000
  - Merchant: "Unknown Wire Transfer"
  - Location: "Lagos, Nigeria"
  - Time: 02:30 AM
        ↓
Step 1: Amount scoring
  ₹1,50,000 > ₹1,00,000 → +0.35
        ↓
Step 2: Merchant keyword scoring
  "unknown" + "wire transfer" match HIGH_RISK_KEYWORDS → +0.40
        ↓
Step 3: Location scoring
  "nigeria" matches HIGH_RISK_LOCATIONS → +0.35
        ↓
Step 4: Time scoring
  02:30 AM is between 12 AM–4 AM → +0.25
        ↓
Total score = 0.35 + 0.40 + 0.35 + 0.25 = 1.0 (capped at 1.0)
        ↓
Score ≥ 0.6 → HIGH RISK 🔴
Result: "High fraud risk detected (100%). Block this transaction."
        ↓
Step 5: Save to DB
  Saved to fraud_reports table
  Admin sees it in Fraud Centre page
```

#### Scoring table

| Factor | Trigger | Score Added |
|---|---|---|
| Very large amount | > ₹2,00,000 | +0.50 |
| Large amount | > ₹1,00,000 | +0.35 |
| Medium amount | > ₹50,000 | +0.20 |
| Small-large amount | > ₹20,000 | +0.10 |
| High-risk merchant | unknown, crypto, bitcoin, wire transfer, casino, lottery | +0.40 |
| Medium-risk merchant | atm, cash, transfer, forex, exchange | +0.15 |
| High-risk location | Nigeria, Ghana, Unknown, Iran, North Korea | +0.35 |
| Late night (12–4 AM) | Time between 00:00–03:59 | +0.25 |
| Early morning (4–6 AM) | Time between 04:00–05:59 | +0.10 |

#### Risk levels

| Score | Risk Level | Action |
|---|---|---|
| < 0.35 | Low — Safe ✅ | Transaction allowed |
| 0.35–0.59 | Medium — Suspicious ⚠️ | Verify before proceeding |
| ≥ 0.60 | High — Fraud 🔴 | Block transaction immediately |

---

## 9. Database Design

**Database:** `bankmind` (MySQL)

### Tables

#### users
| Column | Type | Description |
|---|---|---|
| id | INT PK | Auto-increment user ID |
| email | VARCHAR(255) | Unique login email |
| hashed_password | VARCHAR(255) | bcrypt hashed password |
| full_name | VARCHAR(255) | User's full name |
| is_active | BOOLEAN | Account active status |
| is_admin | BOOLEAN | Admin access flag |
| created_at | DATETIME | Registration timestamp |

#### complaints
| Column | Type | Description |
|---|---|---|
| id | INT PK | Auto-increment |
| user_id | INT FK | References users.id |
| category | VARCHAR(100) | transaction/loan/account/fraud/other |
| description | TEXT | Full complaint text |
| status | VARCHAR(50) | open / in_progress / resolved |
| created_at | DATETIME | Submission timestamp |

#### fraud_reports
| Column | Type | Description |
|---|---|---|
| id | INT PK | Auto-increment |
| user_id | INT FK | References users.id |
| amount | FLOAT | Transaction amount |
| merchant | VARCHAR(255) | Merchant name |
| location | VARCHAR(255) | Transaction location |
| time | VARCHAR(50) | Transaction time |
| is_fraud | BOOLEAN | Fraud verdict |
| risk_level | VARCHAR(20) | Low / Medium / High |
| confidence | FLOAT | Risk score (0.0–1.0) |
| created_at | DATETIME | Report timestamp |

#### document_verifications
| Column | Type | Description |
|---|---|---|
| id | INT PK | Auto-increment |
| user_id | INT FK | References users.id |
| doc_type | VARCHAR(50) | aadhaar/pan/salary_slip/bank_statement |
| filename | VARCHAR(255) | Uploaded file name |
| verified | BOOLEAN | Verification result |
| extracted_fields | TEXT | JSON string of extracted fields |
| created_at | DATETIME | Upload timestamp |

---

## 10. API Endpoints

**Base URL:** `http://localhost:8000`

### Auth (`/api/v1/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register new user |
| POST | `/login` | Login, returns JWT token |
| GET | `/me` | Get current user info |
| POST | `/forgot-password` | Password reset |

### Chat (`/api/v1/chat`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Send message to AI chatbot |

### Loans (`/api/v1/loans`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/predict` | Check loan eligibility |

### Documents (`/api/v1/documents`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/verify` | Upload and verify a document |

### Complaints (`/api/v1/complaints`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Submit a new complaint |
| GET | `/` | Get current user's complaints |

### Fraud (`/api/v1/fraud`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/detect` | Analyse a transaction for fraud |

### Admin (`/api/v1/admin`) — requires `is_admin = true`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | Platform statistics |
| GET | `/users` | All registered users |
| PATCH | `/users/{id}/toggle-active` | Activate/deactivate user |
| GET | `/complaints` | All complaints with user info |
| PATCH | `/complaints/{id}/status` | Update complaint status |
| GET | `/fraud-reports` | All fraud detection reports |
| GET | `/document-verifications` | All document uploads |

---

## 11. Running the Project

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8 running on port 3306

### Backend
```bash
cd BankMind-AI/backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Train the chatbot (only once)
python app/services/train_chatbot.py

# Start the server
uvicorn app.main:app --reload
# Runs on http://localhost:8000
# API docs at http://localhost:8000/docs
```

### Frontend
```bash
cd BankMind-AI/frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Database setup
```sql
CREATE DATABASE bankmind;
-- Tables are auto-created by SQLAlchemy on first backend start

-- To create an admin account:
UPDATE users SET is_admin = 1 WHERE email = 'your@email.com';
```

### Environment variables (`backend/.env`)
```
DATABASE_URL=mysql+pymysql://root:root@127.0.0.1:3306/bankmind
SECRET_KEY=your-secret-key-here
CORS_ORIGINS=http://localhost:5173
```

---

*Documentation generated for BankMind AI v0.4.0*
