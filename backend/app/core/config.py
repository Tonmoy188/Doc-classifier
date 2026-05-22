from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_NAME: str = "Document Classifier"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "sqlite:///./classifier.db"

    # ML Model
    MODEL_NAME: str = "cross-encoder/nli-deberta-v3-base"
    MAX_TEXT_LENGTH: int = 512
    CONFIDENCE_THRESHOLD: float = 0.3

    # File upload
    MAX_FILE_SIZE_MB: int = 10
    ALLOWED_EXTENSIONS: list[str] = ["pdf", "docx", "doc", "txt"]

    # CORS
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
