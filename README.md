# Intelligent Document Classifier

An enterprise-grade, full-stack web application designed to ingest, parse, and dynamically categorize unstructured text documents using state-of-the-art Natural Language Inference (NLI) deep learning architectures.

### 🌐 Live Production Demo

👉 **[Launch Interactive Web Interface](https://www.google.com/search?q=https://doc-classifier-backend.onrender.com)**

---

# 📋 Architectural Overview

In production data pipelines, handling high volumes of unstructured documents (invoices, legal contracts, technical support tickets) traditionally requires training highly specific, rigid classification models for every new category.

This **Intelligent Document Classifier** solves this friction tier by leveraging a specialized **Zero-Shot Natural Language Inference (NLI)** engine. By utilizing a deep learning transformer model backend, the system allows users to define custom classification labels on the fly without requiring any model retraining or fine-tuning.

The application is deployed on cloud infrastructure as a high-throughput Python FastAPI backend coupled with a responsive React production client layer, handling complex multi-stage text processing pipelines with defensive validation barriers.

---

# ⚙️ Core System Architecture

| Tier Module | Component Tech | Engineering Mechanics |
| --- | --- | --- |
| 🎨 **Frontend Client** | React 18 / Vite / Tailwind | Features an asynchronous state-machine interface tracking multi-stage processing intervals, responsive data charts, and clean file-drop abstractions. |
| 🧠 **ML Inference Engine** | PyTorch / Transformers | Leverages the `cross-encoder/nli-deberta-v3-base` topology to evaluate semantic premise/hypothesis pairs for accurate dynamic classification. |
| 🛡️ **API Routing Tier** | Python 3.11 / FastAPI | Handles stream chunking, serves prediction endpoints asynchronously, and manages structural context window boundaries securely. |

---

# 🛠️ Technology Stack

* **Frontend Architecture:** React 18, Vite Bundler, Tailwind CSS Engine, Axios Client, React-Dropzone State UI

<br>

* **Backend Core Engine:** Python 3.11, FastAPI Framework, Uvicorn ASGI Server, Python-Dotenv System Configurations

<br>

* **Deep Learning Runtime:** PyTorch Core, Hugging Face Transformers Library, Tokenizers Execution Layer

---

# ☁️ Cloud Deployment Configuration (Render)

This repository is optimized for seamless deployment on **Render** via infrastructure-as-code or manual web service setups.

---

## 1. Backend API Web Service

* **Environment:** `Python`

<br>

* **Build Command:** `pip install -r requirements.txt`

<br>

* **Start Command:** `python -m uvicorn app.main:app --host 0.0.0.0 --port 10000`

<br>

* **Environment Variables:**
```env
PYTHON_VERSION = 3.11.0

```

> 📥 **Model Ingestion Note:** On the initial deployment boot or first API hit, the Render container will automatically fetch and cache the `deberta-v3` weights securely into the runtime environment memory.

---

## 2. Frontend Static Site

* **Environment:** `Static Site`

<br>

* **Build Command:** `npm install && npm run build`

<br>

* **Publish Directory:** `dist`

<br>

* **Environment Variables:**
```env
VITE_API_URL = https://your-backend-service-name.onrender.com

```

---

# 💎 High-Engineering Highlights

* **Defensive Token Truncation:** To guarantee input text strings never overrun the transformer model's absolute 512-token context envelope, the backend implements a clean **Head-and-Tail character pooling algorithm** to protect memory registers from out-of-bounds compilation errors.

<br>

* **Dynamic Zero-Shot Labeling:** By restructuring classification tasks into directional NLI validation problems, the system handles real-time data domain changes cleanly without requiring pipeline engineering hotfixes or dataset label restructurings.

<br>

* **Isolated Client State Machine:** The React UI encapsulates dynamic prediction loading animations, processing stage boundaries, and strict FastAPI validation error handlers inside decoupled state components.

<br>

* **Production-Grade Infrastructure Security:** Core development configurations, build outputs (`dist`), local databases, and third-party modules (`node_modules`, `venv`) are cleanly isolated and blocked from public code exposure by strict root `.gitignore` parameters.

---

# 🗺️ Product Development Roadmap

* [ ] **Multi-Format Extraction Pipelines** — Integrate native binary parsers (`PyMuPDF`, `python-docx`) to allow seamless drag-and-drop ingestion of complex `.pdf` and `.docx` file types.

<br>

* [ ] **Batch Processing Concurrency** — Leverage asynchronous Python thread workers to process large-scale directories containing hundreds of files simultaneously.

<br>

* [ ] **Localized Persistence Layer** — Connect an active SQLite database layer to store historical classification runs, allowing users to track performance analytics over time.

<br>

* [ ] **GPU Inference Optimization** — Implement automated execution checks to instantly scale computation to CUDA-enabled GPUs when deployed on hardware cluster environments.
