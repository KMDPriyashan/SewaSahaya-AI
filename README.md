# SewaSahaya AI

SewaSahaya AI is a local demonstration portal for Sri Lankan government-service preparation, form pre-checking, guided form practice, and counter-ready summaries.

## Requirements

- Windows PowerShell
- Python 3.10+
- A modern browser
- Optional: Google Gemini API key for AI verification

## Configure

```powershell
cd C:\Users\KMDPriyashan\.gemini\antigravity\scratch\sewasahaya-ai\backend
Copy-Item .env.example .env
```

Edit `backend\.env`:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key_here
APP_ENV=development
```

Leaving `GEMINI_API_KEY` empty keeps the portal working with deterministic field/service fallbacks. `/api/verify-form` will clearly report that Gemini verification is unavailable.

## Start the backend

Open PowerShell 1:

```powershell
cd C:\Users\KMDPriyashan\.gemini\antigravity\scratch\sewasahaya-ai\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend health: <http://127.0.0.1:8000/health>

API documentation: <http://127.0.0.1:8000/docs>

## Start the frontend

Open PowerShell 2:

```powershell
cd C:\Users\KMDPriyashan\.gemini\antigravity\scratch\sewasahaya-ai\frontend
python -m http.server 5501
```

Open: <http://127.0.0.1:5501/index.html>

The five portal pages are `index.html`, `checklist.html`, `verify.html`, `prep.html`, and `guided-forms.html`. Language, selected service, clarification, verification result, and guided-form drafts are stored in browser `localStorage`.

## Privacy

Uploaded form images are read transiently in memory and are not stored on disk or in a database. This prototype provides preparation guidance only; final approval rests with the relevant government office.
