"""
Run this script once to train and save the chatbot model:
    .venv\Scripts\python app/services/train_chatbot.py
"""
import os
import pickle
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from sentence_transformers import SentenceTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
import numpy as np

from app.services.training_data import INTENT_DATA

MODEL_DIR = os.path.join(os.path.dirname(__file__), "chatbot_model")
CLASSIFIER_PATH = os.path.join(os.path.dirname(__file__), "classifier.pkl")

print("Loading sentence transformer...")
encoder = SentenceTransformer("all-MiniLM-L6-v2")

sentences = [item[0] for item in INTENT_DATA]
labels = [item[1] for item in INTENT_DATA]

print(f"Encoding {len(sentences)} training examples...")
embeddings = encoder.encode(sentences, show_progress_bar=True)

classifier = LogisticRegression(max_iter=1000, C=5.0)
classifier.fit(embeddings, labels)

scores = cross_val_score(classifier, embeddings, labels, cv=5)
print(f"Cross-validation accuracy: {np.mean(scores):.2%} (+/- {np.std(scores):.2%})")

encoder.save(MODEL_DIR)
with open(CLASSIFIER_PATH, "wb") as f:
    pickle.dump(classifier, f)

print(f"Model saved to: {MODEL_DIR}")
print(f"Classifier saved to: {CLASSIFIER_PATH}")
print("Training complete!")
