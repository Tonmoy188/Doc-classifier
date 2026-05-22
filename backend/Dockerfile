FROM python:3.11-slim

WORKDIR /app

# System deps for pdfplumber and python-magic
RUN apt-get update && apt-get install -y \
    libmagic1 \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# IMPORTANT: Install PyTorch CPU-only wheel BEFORE the rest of requirements.
# The default 'pip install torch' pulls the CUDA-enabled wheel (~2.5GB),
# which exceeds Render's free-tier RAM limit and will OOM-crash the build.
# The CPU wheel is ~200MB and works fine for inference on Render.
RUN pip install --no-cache-dir torch==2.3.0 --index-url https://download.pytorch.org/whl/cpu

# Install remaining dependencies (transformers, fastapi, etc.)
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download the HuggingFace model at build time so cold starts are fast
RUN python -c "from transformers import pipeline; pipeline('zero-shot-classification', model='cross-encoder/nli-deberta-v3-base')"

COPY app/ ./app/

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
