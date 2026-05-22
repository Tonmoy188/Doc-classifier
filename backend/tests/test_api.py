"""
Basic tests for the classifier API.
Run: cd backend && pytest tests/
"""

import io
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import init_db

client = TestClient(app)


def setup_module():
    init_db()


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"


def test_classify_txt():
    txt_content = b"This agreement is entered into by the parties below and constitutes a binding legal contract."
    file = io.BytesIO(txt_content)
    res = client.post(
        "/api/classify",
        files={"file": ("test.txt", file, "text/plain")},
    )
    assert res.status_code == 200
    data = res.json()
    assert "predicted_label" in data
    assert "confidence" in data
    assert 0.0 <= data["confidence"] <= 1.0
    assert len(data["all_scores"]) > 0


def test_classify_unsupported_type():
    res = client.post(
        "/api/classify",
        files={"file": ("test.jpg", io.BytesIO(b"fake"), "image/jpeg")},
    )
    assert res.status_code == 422


def test_history():
    res = client.get("/api/history")
    assert res.status_code == 200
    assert isinstance(res.json(), list)
