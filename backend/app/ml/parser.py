"""
File parser module.
Extracts plain text from PDF, DOCX, and TXT files.

Scanned-document detection: if a PDF yields near-zero text across the
majority of its pages, raises a clear ValueError instead of silently
passing an empty string to the classifier.
"""

import io
import logging
from typing import Tuple

import pdfplumber
from docx import Document

logger = logging.getLogger(__name__)

MIN_TEXT_CHARS_PER_PAGE = 30  # below this threshold → likely scanned/image page


def parse_pdf(file_bytes: bytes) -> str:
    """
    Extract text from a PDF using pdfplumber.

    Detects scanned documents: if >60% of pages return near-zero text,
    raises ValueError with an actionable message for the user.
    """
    text_parts = []
    total_pages = 0
    blank_pages = 0

    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        total_pages = len(pdf.pages)
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text and len(page_text.strip()) >= MIN_TEXT_CHARS_PER_PAGE:
                text_parts.append(page_text)
            else:
                blank_pages += 1

    # Majority of pages blank → almost certainly a scanned/image PDF
    if total_pages > 0 and (blank_pages / total_pages) > 0.6:
        raise ValueError(
            "This PDF appears to be a scanned image with no extractable text layer. "
            "Please use a PDF with selectable text, or run it through an OCR tool first "
            "(e.g. Adobe Acrobat, Google Drive, or Tesseract)."
        )

    return "\n".join(text_parts)


def parse_docx(file_bytes: bytes) -> str:
    """Extract text from a DOCX file, including table cell content."""
    doc = Document(io.BytesIO(file_bytes))
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    paragraphs.append(cell.text)
    return "\n".join(paragraphs)


def parse_txt(file_bytes: bytes) -> str:
    """Decode plain text, falling back to latin-1 if UTF-8 fails."""
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return file_bytes.decode("latin-1", errors="replace")


def extract_text(file_bytes: bytes, filename: str) -> Tuple[str, str]:
    """
    Extract text from an uploaded file.

    Returns:
        (extracted_text, file_type)

    Raises:
        ValueError: Unsupported type, scanned PDF, or empty result.
    """
    name_lower = filename.lower()

    if name_lower.endswith(".pdf"):
        file_type = "pdf"
        text = parse_pdf(file_bytes)  # may raise ValueError for scanned docs
    elif name_lower.endswith((".docx", ".doc")):
        file_type = "docx"
        text = parse_docx(file_bytes)
    elif name_lower.endswith(".txt"):
        file_type = "txt"
        text = parse_txt(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: {filename}")

    if not text.strip():
        raise ValueError("No readable text found in this file.")

    return text.strip(), file_type
