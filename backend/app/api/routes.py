import json
import logging
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.ml.classifier import get_classifier
from app.ml.parser import extract_text
from app.models.classification import Classification
from app.schemas.classification import (
    ClassificationResponse,
    ClassificationHistory,
    HealthCheck,
    LabelScore,
)

router = APIRouter()
logger = logging.getLogger(__name__)
settings = get_settings()


@router.get("/health", response_model=HealthCheck)
def health_check():
    """Check API and model status."""
    try:
        clf = get_classifier()
        model_loaded = clf.is_loaded
    except Exception:
        model_loaded = False

    return HealthCheck(
        status="ok",
        model_loaded=model_loaded,
        version=settings.APP_VERSION,
    )


@router.post("/classify", response_model=ClassificationResponse)
async def classify_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """
    Upload a PDF, DOCX, or TXT file and receive a classification.
    """
    # Validate file size
    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.MAX_FILE_SIZE_MB}MB",
        )

    # Extract text (raises ValueError for scanned docs or bad types)
    try:
        text, file_type = extract_text(content, file.filename or "upload")
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    # Offload CPU-bound ML inference to a worker thread.
    # Calling clf.classify() directly inside async def would block the
    # entire FastAPI event loop, freezing all concurrent requests.
    clf = get_classifier()
    try:
        result = await run_in_threadpool(clf.classify, text)
    except Exception as e:
        logger.error(f"Inference crash: {e}")
        raise HTTPException(status_code=500, detail="Machine learning inference engine failure.")

    # Persist to DB
    word_count = len(text.split())
    text_preview = text[:300]

    record = Classification(
        filename=file.filename,
        file_type=file_type,
        predicted_label=result["predicted_label"],
        confidence=result["confidence"],
        all_scores=json.dumps(result["all_scores"]),
        text_preview=text_preview,
        word_count=word_count,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return ClassificationResponse(
        id=record.id,
        filename=record.filename,
        file_type=record.file_type,
        predicted_label=record.predicted_label,
        confidence=record.confidence,
        all_scores=[LabelScore(**s) for s in result["all_scores"]],
        text_preview=record.text_preview,
        word_count=record.word_count,
        created_at=record.created_at,
    )


@router.get("/history", response_model=list[ClassificationHistory])
def get_history(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    """Return recent classification history."""
    records = (
        db.query(Classification)
        .order_by(Classification.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return records


@router.delete("/history/{record_id}")
def delete_record(record_id: int, db: Session = Depends(get_db)):
    """Delete a classification record."""
    record = db.query(Classification).filter(Classification.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found.")
    db.delete(record)
    db.commit()
    return {"message": "Deleted."}
