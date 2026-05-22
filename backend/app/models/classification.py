from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.sql import func
from app.core.database import Base


class Classification(Base):
    __tablename__ = "classifications"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_type = Column(String(20), nullable=False)
    predicted_label = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    all_scores = Column(Text, nullable=True)   # JSON string of all label scores
    text_preview = Column(Text, nullable=True)  # First 300 chars of extracted text
    word_count = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
