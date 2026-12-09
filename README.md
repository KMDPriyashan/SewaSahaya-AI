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


```mermaid
flowchart TB
    classDef client fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b
    classDef browser fill:#f0f9ff,stroke:#0284c7,stroke-width:1.5px,color:#0c4a6e
    classDef backend fill:#f8fafc,stroke:#334155,stroke-width:2px,color:#0f172a
    classDef ai fill:#fefce8,stroke:#ca8a04,stroke-width:2px,color:#713f12
    classDef data fill:#f3e8ff,stroke:#7e22ce,stroke-width:1.5px,color:#581c87

    subgraph Citizen_Layer ["1. Citizen Interface — Multi-Page Web Portal (Sinhala / Tamil / Singlish)"]
        direction LR
        P1["index.html<br/>Home & Service Portal"]:::client
        P2["checklist.html<br/>Smart Checklist & Finder"]:::client
        P3["verify.html<br/>Form / Doc Verification"]:::client
        P4["prep.html<br/>Counter & Visit Prep"]:::client
        P5["guided-forms.html<br/>Guided Form Filler"]:::client
    end

    subgraph Browser_Capabilities ["2. Client-Side State & Accessibility"]
        direction LR
        LS[("localStorage<br/>Session State & Language")]:::browser
        WS["Web Speech API<br/>Voice Read-Aloud & Mic Search"]:::browser
        PR["Print & Clipboard<br/>Counter Checklist Export"]:::browser
    end

    Citizen_Layer <--> Browser_Capabilities

    subgraph API_Gateway ["3. FastAPI Backend (Transient In-Memory Processing — No Permanent PII Storage)"]
        direction TB
        EP1["GET /api/services<br/>Service Catalog, Checklists & Visit Metadata"]:::backend
        EP2["POST /api/clarify-intent<br/>Singlish / Tanglish Disambiguation"]:::backend
        EP3["POST /api/verify-form<br/>Multimodal Form & Document Pre-Check"]:::backend
        EP4["POST /api/validate-field & /api/field-assist<br/>Real-Time Field Fit & Format Suggestions"]:::backend
        FB["Rule & Pattern Engine<br/>Fast Heuristic Check + Offline Fallback"]:::backend
    end

    P1 & P2 & P3 & P4 & P5 <-->|"REST JSON / Multipart Upload"| API_Gateway

    subgraph Knowledge_And_AI ["4. Service Knowledge Base & Google Gemini AI"]
        direction LR
        KB[("services.json<br/>SL Gov Checklists, Visit Prep & Form Schemas")]:::data
        GM["Google Gemini API<br/>(Multimodal Vision + Text Reasoning)<br/>Structured JSON Output"]:::ai
    end

    EP1 --> KB
    EP2 & EP4 --> FB
    FB -->|"Low Confidence / Deep Reasoning"| GM
    EP3 -->|"In-Memory Image Bytes (Discarded After Response)"| GM