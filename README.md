# SewaSahaya AI (MVP Starter)

**SewaSahaya AI** is a lightweight prototype for a Sri Lankan public service digitalisation assistant. It helps citizens prepare before visiting government offices by providing:

- **Multilingual Guidance:** Sinhala, Tamil, and Singlish / Tanglish service checklists.
- **Service Checklists:** Structured document and step checklists (NIC, Birth Certificate copy, Grama Niladhari certificates).
- **Transient Form/Document Pre-Verification:** Upload a photo of a filled form or supporting document for pre-check guidance using FastAPI and the Google GenAI SDK (`google-genai`).

> **Privacy & Scope Notice:** Uploaded images are processed transiently in memory for pre-verification only and are **not permanently stored** on disk or in a database. SewaSahaya AI provides preparation guidance only and does **not** issue official government approvals.

---

## Folder Structure

```text
sewasahaya-ai/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       └── data/
│           └── services.json
└── frontend/
    ├── index.html
    ├── styles.css
    └── app.js
```

---

## Local Setup & Run (Windows PowerShell)

### 1. Open the project folder

```powershell
cd C:\Users\KMDPriyashan\.gemini\antigravity\scratch\sewasahaya-ai
```

### 2. Set up the Backend (`backend/`)

Create and activate a Python virtual environment, install dependencies, and create your local `.env` file from `.env.example`:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

*(Optional for this starter step, required for the upcoming Gemini AI step)*: Open `backend\.env` and add your API key:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key_here
APP_ENV=development
```

Start the FastAPI backend server:
=======================================================================================
```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
=======================================================================================

Verify the backend is running by visiting:
- Health check: http://127.0.0.1:8000/health
- Interactive API docs: http://127.0.0.1:8000/docs

### 3. Run the Frontend (`frontend/`)

Open a **second** PowerShell terminal and serve the static frontend folder:
=========================================================================================
```powershell
cd C:\Users\KMDPriyashan\.gemini\antigravity\scratch\sewasahaya-ai\frontend
python -m http.server 5500
```
========================================================================================
Then open http://127.0.0.1:5500 in your browser.
