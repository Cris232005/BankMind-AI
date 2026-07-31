"""
Train a Random Forest model for loan eligibility prediction.
Run once: python app/services/train_loan_model.py
"""
import os
import pickle
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

np.random.seed(42)
N = 5000

# Features: monthly_income, loan_amount, tenure_months, employment_type_enc, emi, emi_ratio
monthly_income = np.random.randint(10000, 200000, N).astype(float)
loan_amount = np.random.randint(50000, 5000000, N).astype(float)
tenure_months = np.random.choice([12, 24, 36, 48, 60, 84, 120], N).astype(float)
employment_type = np.random.choice(["salaried", "self_employed", "business"], N, p=[0.6, 0.25, 0.15])

emp_enc = LabelEncoder()
employment_enc = emp_enc.fit_transform(employment_type).astype(float)

multiplier_map = {"salaried": 60, "self_employed": 48, "business": 54}
multipliers = np.array([multiplier_map[e] for e in employment_type])
max_amount = monthly_income * multipliers

r = (8.5 / 12) / 100
emi = (loan_amount * r * (1 + r) ** tenure_months) / ((1 + r) ** tenure_months - 1)
emi_ratio = emi / monthly_income

# Label: eligible if all conditions met
eligible = (
    (loan_amount <= max_amount) &
    (emi_ratio <= 0.5) &
    (monthly_income >= 15000)
).astype(int)

# Add some noise to make it realistic
noise_idx = np.random.choice(N, size=int(N * 0.05), replace=False)
eligible[noise_idx] = 1 - eligible[noise_idx]

X = np.column_stack([monthly_income, loan_amount, tenure_months, employment_enc, emi, emi_ratio])
y = eligible

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42, class_weight="balanced")
model.fit(X_train, y_train)

print("Loan Model Performance:")
print(classification_report(y_test, model.predict(X_test)))

save_dir = os.path.dirname(__file__)
with open(os.path.join(save_dir, "loan_model.pkl"), "wb") as f:
    pickle.dump(model, f)
with open(os.path.join(save_dir, "loan_encoder.pkl"), "wb") as f:
    pickle.dump(emp_enc, f)

print("Saved: loan_model.pkl, loan_encoder.pkl")
