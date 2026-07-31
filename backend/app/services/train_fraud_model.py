"""
Train an XGBoost model for fraud detection.
Run once: python app/services/train_fraud_model.py
"""
import os
import pickle
import numpy as np
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from imblearn.over_sampling import SMOTE

np.random.seed(42)
N = 8000
FRAUD_RATIO = 0.15  # 15% fraud cases

n_fraud = int(N * FRAUD_RATIO)
n_legit = N - n_fraud

# --- Legitimate transactions ---
legit_amount       = np.random.exponential(3000, n_legit)           # avg ₹3000
legit_hour         = np.random.choice(range(8, 22), n_legit)        # daytime
legit_merchant_risk = np.random.choice([0, 1], n_legit, p=[0.95, 0.05])  # mostly safe
legit_location_risk = np.random.choice([0, 1], n_legit, p=[0.97, 0.03])  # mostly local
legit_label        = np.zeros(n_legit)

# --- Fraudulent transactions ---
fraud_amount       = np.random.exponential(80000, n_fraud)           # avg ₹80000
fraud_hour         = np.random.choice(list(range(0, 5)) + list(range(22, 24)), n_fraud)  # late night
fraud_merchant_risk = np.random.choice([0, 1], n_fraud, p=[0.2, 0.8])   # mostly risky
fraud_location_risk = np.random.choice([0, 1], n_fraud, p=[0.3, 0.7])   # mostly foreign
fraud_label        = np.ones(n_fraud)

amounts       = np.concatenate([legit_amount, fraud_amount])
hours         = np.concatenate([legit_hour, fraud_hour])
merchant_risk = np.concatenate([legit_merchant_risk, fraud_merchant_risk])
location_risk = np.concatenate([legit_location_risk, fraud_location_risk])
labels        = np.concatenate([legit_label, fraud_label])

# Derived features
amount_log    = np.log1p(amounts)
is_night      = ((hours >= 0) & (hours < 5)).astype(float)
is_large      = (amounts > 50000).astype(float)
risk_combo    = (merchant_risk + location_risk).astype(float)

X = np.column_stack([amount_log, hours, merchant_risk, location_risk, is_night, is_large, risk_combo])
y = labels

# Balance with SMOTE
sm = SMOTE(random_state=42)
X_res, y_res = sm.fit_resample(X, y)

X_train, X_test, y_train, y_test = train_test_split(X_res, y_res, test_size=0.2, random_state=42)

model = XGBClassifier(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.1,
    scale_pos_weight=3,
    use_label_encoder=False,
    eval_metric="logloss",
    random_state=42,
)
model.fit(X_train, y_train)

print("Fraud Model Performance:")
print(classification_report(y_test, model.predict(X_test)))

save_dir = os.path.dirname(__file__)
with open(os.path.join(save_dir, "fraud_model.pkl"), "wb") as f:
    pickle.dump(model, f)

print("Saved: fraud_model.pkl")
