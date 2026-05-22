# Document Classifier

A production-grade AI document classifier supporting PDFs, Word docs, and plain text — with medical/legal domain awareness, confidence scoring, and a modern React UI.

## Tech Stack
- **Frontend**: React 18 + Vite + TailwindCSS
- **Backend**: FastAPI + Python 3.11
- **ML**: HuggingFace Transformers (`DeBERTa-v3-base-zeroshot`)
- **Parsing**: pdfplumber, python-docx
- **Database**: SQLite (dev) → PostgreSQL (prod)
- **Deploy**: Render (Docker backend + Static frontend)

## Project Structure
```
doc-classifier/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── core/         # Config, DB, dependencies
│   │   ├── ml/           # Classifier logic
│   │   ├── models/       # SQLAlchemy ORM models
│   │   └── schemas/      # Pydantic schemas
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI
│   │   ├── pages/        # Route pages
│   │   ├── hooks/        # Custom hooks
│   │   └── api/          # Axios API client
│   └── package.json
└── render.yaml           # Render deployment config
```

## Quickstart (Local)

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

## Categories Supported
- Medical Report
- Legal Contract
- Invoice / Financial
- Research Paper
- News Article
- Personal Letter
- Technical Manual
- General Document

## Deploy to Render
1. Push to GitHub
2. Connect repo on render.com
3. Render auto-deploys from `render.yaml`

API docs auto-generated at `/docs` (Swagger) and `/redoc`.
