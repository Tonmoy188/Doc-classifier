"""
Document Classifier using HuggingFace zero-shot classification.

Model: cross-encoder/nli-deberta-v3-base
Approach: Zero-shot NLI — no training data required.
          For a fine-tuned model, swap pipeline to 'text-classification'
          with a trained checkpoint.
"""

import json
import logging
from functools import lru_cache
from transformers import pipeline

logger = logging.getLogger(__name__)

# Document categories — extend these for your specific domain
DOCUMENT_LABELS = [
    "medical report",
    "legal contract",
    "invoice or financial document",
    "research paper or academic document",
    "news article",
    "personal letter or email",
    "technical manual or user guide",
    "general document",
]

# Hypothesis template for NLI-based zero-shot
HYPOTHESIS_TEMPLATE = "This document is a {}."


class DocumentClassifier:
    def __init__(self, model_name: str = "cross-encoder/nli-deberta-v3-base"):
        self.model_name = model_name
        self._pipeline = None

    def load(self):
        """Load model into memory. Called once at startup."""
        logger.info(f"Loading model: {self.model_name}")
        self._pipeline = pipeline(
            "zero-shot-classification",
            model=self.model_name,
            device=-1,  # CPU; set to 0 for CUDA GPU
        )
        logger.info("Model loaded successfully.")

    @property
    def is_loaded(self) -> bool:
        return self._pipeline is not None

    def classify(self, text: str) -> dict:
        """
        Classify text into document categories.

        Uses Head-and-Tail Pooling: captures the first 1500 and last 1500
        characters so the model sees both the document header AND conclusion
        blocks (signatures, totals, billing tables) which are critical for
        accurate classification of legal and financial documents.

        Returns:
            {
                "predicted_label": str,
                "confidence": float,
                "all_scores": [{"label": str, "score": float}, ...]
            }
        """
        if not self.is_loaded:
            raise RuntimeError("Model not loaded. Call .load() first.")

        text_clean = text.strip()
        if not text_clean:
            raise ValueError("Empty text provided.")

        # Head-and-Tail Pooling calibrated for DeBERTa's 512-token context window.
        # ~1100 chars ≈ 220 tokens per side; two sides + separator stays safely
        # under 512 tokens so the tail is never silently re-truncated by HF.
        if len(text_clean) > 2200:
            head = text_clean[:1100]
            tail = text_clean[-1100:]
            text_input = f"{head}\n\n[...context window truncation...]\n\n{tail}"
        else:
            text_input = text_clean

        result = self._pipeline(
            text_input,
            candidate_labels=DOCUMENT_LABELS,
            hypothesis_template=HYPOTHESIS_TEMPLATE,
            multi_label=False,
        )

        all_scores = [
            {"label": label, "score": round(score, 4)}
            for label, score in zip(result["labels"], result["scores"])
        ]

        return {
            "predicted_label": result["labels"][0],
            "confidence": round(result["scores"][0], 4),
            "all_scores": all_scores,
        }


@lru_cache(maxsize=1)
def get_classifier() -> DocumentClassifier:
    """Singleton classifier — load once, reuse forever."""
    clf = DocumentClassifier()
    clf.load()
    return clf