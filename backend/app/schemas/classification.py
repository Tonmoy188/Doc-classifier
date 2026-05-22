from pydantic import BaseModel
from datetime import datetime


class LabelScore(BaseModel):
    label: str
    score: float


class ClassificationResponse(BaseModel):
    id: int
    filename: str
    file_type: str
    predicted_label: str
    confidence: float
    all_scores: list[LabelScore]
    text_preview: str
    word_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class ClassificationHistory(BaseModel):
    id: int
    filename: str
    predicted_label: str
    confidence: float
    file_type: str
    created_at: datetime

    class Config:
        from_attributes = True


class HealthCheck(BaseModel):
    status: str
    model_loaded: bool
    version: str
