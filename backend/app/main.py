"""SewaSahaya AI - FastAPI backend application."""

import logging
import os
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.field_assistant import assist_guided_field
from app.gemini_verifier import get_gemini_api_key, verify_document_with_gemini
from app.guided_forms_validator import get_all_guided_forms, validate_guided_field
from app.readiness_summary import build_counter_readiness_summary
from app.schemas import (
    FieldAssistRequest,
    FieldAssistResponse,
    GovernmentService,
    GuidedFormsListResponse,
    LanguageCode,
    ServicesListResponse,
    ValidateFieldRequest,
    ValidateFieldResponse,
    VerifyFormResponse,
)
from app.services_catalog import get_all_services, get_service_by_id

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

APP_ENV = os.getenv("APP_ENV", "development")

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
VALID_LANGUAGES: set[LanguageCode] = {"sinhala", "tamil", "singlish"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB ephemeral memory limit

app = FastAPI(
    title="SewaSahaya AI API",
    description=(
        "Backend API for Sri Lankan government service checklists and ephemeral "
        "form/document pre-verification using Gemini 2.5 Flash."
    ),
    version="0.2.0",
)

# Permissive local CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _matches_image_signature(image_bytes: bytes, content_type: str) -> bool:
    """Perform lightweight magic-byte validation in memory."""
    if content_type == "image/jpeg":
        return image_bytes.startswith(b"\xff\xd8\xff")
    if content_type == "image/png":
        return image_bytes.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/webp":
        return (
            len(image_bytes) >= 12
            and image_bytes[:4] == b"RIFF"
            and image_bytes[8:12] == b"WEBP"
        )
    return False


@app.get("/health")
def health_check() -> dict[str, Any]:
    """Basic health check endpoint."""
    return {
        "status": "ok",
        "service": "sewasahaya-ai-backend",
        "environment": APP_ENV,
        "gemini_configured": bool(get_gemini_api_key()),
    }


@app.get("/api/services", response_model=ServicesListResponse)
def list_services() -> dict[str, Any]:
    """Return available Sri Lankan government services and multilingual checklists."""
    return {"services": get_all_services()}


@app.get("/api/services/{service_id}", response_model=GovernmentService)
def get_service(service_id: str) -> dict[str, Any]:
    """Return details, required documents, and steps for a single service."""
    return get_service_by_id(service_id)


@app.get("/api/guided-forms", response_model=GuidedFormsListResponse)
def list_guided_forms() -> dict[str, Any]:
    """Return Sri Lankan application form schemas for the Guided Forms helper."""
    return {"guided_forms": get_all_guided_forms()}


@app.post("/api/validate-field", response_model=ValidateFieldResponse)
def validate_field_endpoint(payload: ValidateFieldRequest) -> ValidateFieldResponse:
    """Validate a single guided-form field transiently in memory without logging PII."""
    return validate_guided_field(payload)


@app.post("/api/field-assist", response_model=FieldAssistResponse)
async def field_assist_endpoint(payload: FieldAssistRequest) -> FieldAssistResponse:
    """Real-time AI/heuristic field fit checker and safe example format suggester."""
    return await assist_guided_field(payload)


@app.post("/api/verify-form", response_model=VerifyFormResponse)
async def verify_form(
    service_id: str = Form(...),
    language: str = Form("singlish"),
    file: UploadFile = File(...),
) -> VerifyFormResponse:
    """
    Run ephemeral Gemini Vision pre-verification on an uploaded form/document photo.

    Privacy guarantee:
    - File bytes are read strictly in memory and never written to disk or a database.
    - Raw PII, filenames, and image contents are never logged.
    """
    normalized_language = language.strip().lower()
    if normalized_language not in VALID_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Invalid language. Supported values: 'sinhala', 'tamil', 'singlish'.",
        )
    selected_language: LanguageCode = normalized_language  # type: ignore[assignment]

    service = get_service_by_id(service_id.strip())

    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a JPEG, PNG, or WEBP image.",
        )

    try:
        image_bytes = await file.read()
    finally:
        await file.close()

    size_bytes = len(image_bytes)
    if size_bytes == 0:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")

    if size_bytes > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=400,
            detail="Image exceeds the 5 MB limit. Please upload a smaller photo.",
        )

    if not _matches_image_signature(image_bytes, content_type):
        raise HTTPException(
            status_code=400,
            detail="File contents do not match the declared JPEG, PNG, or WEBP image format.",
        )

    verification_result = await verify_document_with_gemini(
        image_bytes=image_bytes,
        mime_type=content_type,
        service=service,
        language=selected_language,
    )

    counter_summary = build_counter_readiness_summary(
        service=service,
        language=selected_language,
        verification=verification_result,
    )

    return VerifyFormResponse(
        service_id=service["id"],
        language=selected_language,
        counter_readiness_summary=counter_summary,
        **verification_result.model_dump(),
    )
