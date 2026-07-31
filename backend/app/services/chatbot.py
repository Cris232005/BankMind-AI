import os
import pickle

_encoder = None
_classifier = None

MODEL_DIR = os.path.join(os.path.dirname(__file__), "chatbot_model")
CLASSIFIER_PATH = os.path.join(os.path.dirname(__file__), "classifier.pkl")


def _load():
    global _encoder, _classifier
    if _encoder is None:
        from sentence_transformers import SentenceTransformer
        _encoder = SentenceTransformer(MODEL_DIR)
    if _classifier is None:
        with open(CLASSIFIER_PATH, "rb") as f:
            _classifier = pickle.load(f)


def predict_intent(message: str, confidence_threshold: float = 0.4) -> str | None:
    _load()
    embedding = _encoder.encode([message])
    proba = _classifier.predict_proba(embedding)[0]
    max_confidence = proba.max()
    if max_confidence < confidence_threshold:
        return None
    return _classifier.predict(embedding)[0]


def is_model_ready() -> bool:
    return os.path.isdir(MODEL_DIR) and os.path.isfile(CLASSIFIER_PATH)
