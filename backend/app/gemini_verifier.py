"""Ephemeral Gemini Vision pre-verification service for SewaSahaya AI."""

import asyncio
import json
import logging
import os
from typing import Any

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from app.schemas import GeminiVerificationOutput, LanguageCode

# Log only non-PII operational metadata (never image bytes, filenames, or field contents).
logger = logging.getLogger("sewasahaya.verifier")

GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_TIMEOUT_SECONDS = 30.0

LANGUAGE_INSTRUCTIONS: dict[LanguageCode, str] = {
    "sinhala": (
        "Write all user-facing fields (confidence_note, verified_items, "
        "missing_or_incorrect_items, missing_supporting_documents, "
        "next_steps_summary, disclaimer) in natural, polite, everyday Sri Lankan "
        "Sinhala (Unicode script)."
    ),
    "tamil": (
        "Write all user-facing fields (confidence_note, verified_items, "
        "missing_or_incorrect_items, missing_supporting_documents, "
        "next_steps_summary, disclaimer) in natural, polite, everyday Sri Lankan "
        "Tamil (Unicode script)."
    ),
    "singlish": (
        "Write all user-facing fields (confidence_note, verified_items, "
        "missing_or_incorrect_items, missing_supporting_documents, "
        "next_steps_summary, disclaimer) in polite, easy-to-understand Sri Lankan "
        "Singlish / Tanglish mixed with simple English terms commonly used at "
        "Divisional Secretariats and Grama Niladhari offices."
    ),
}

DEFAULT_DISCLAIMERS: dict[LanguageCode, str] = {
    "sinhala": (
        "මෙය AI මූලික පරීක්ෂණ සහායකයෙකුගේ මගපෙන්වීමක් පමණි. "
        "අවසාන නිල අනුමැතිය අදාළ රාජ්‍ය නිලධාරියා සතු වේ."
    ),
    "tamil": (
        "இது AI முன்னோட்ட சரிபார்ப்பு வழிகாட்டல் மட்டுமே. "
        "இறுதி உத்தியோகபூர்வ அனுமதி தொடர்புடைய அரச அதிகாரிக்கே உரியது."
    ),
    "singlish": (
        "Meka AI pre-check sahayakayekuge guidance ekak pamanai. "
        "Final official approval eka adala government officer visin pamanak laba dei."
    ),
}


def get_gemini_api_key() -> str:
    """Read GEMINI_API_KEY from the environment."""
    return os.getenv("GEMINI_API_KEY", "").strip()


def build_local_verification_fallback(
    service: dict[str, Any],
    language: LanguageCode,
    reason: str = "unavailable",
) -> GeminiVerificationOutput:
    """Build a structured, privacy-safe result when Gemini cannot verify the image."""
    checklist = [
        item["label"].get(language) or item["label"].get("singlish") or item["id"]
        for item in service.get("checklist", [])
        if item.get("required")
    ]
    service_title = (
        service.get("title", {}).get(language)
        or service.get("title", {}).get("singlish")
        or "selected government service"
    )

    copy = {
        "sinhala": {
            "confidence": (
                "Gemini පරීක්ෂණය දැනට ලබා ගත නොහැකි නිසා මෙම ප්‍රතිඵලය "
                "ලේඛන පරීක්ෂණ මත පදනම් වූ ආදේශිත මගපෙන්වීමකි."
            ),
            "issues": (
                "වෙබ් පින්තූර ආකෘතිය හෝ අත්සන්/හිස් කොටු ස්වයංක්‍රීයව "
                "කියවා තහවුරු කිරීමට Gemini සබැඳුම නොමැත."
            ),
            "next": "පින්තූරය පැහැදිලි ලෙස පරීක්ෂා කර අදාළ මුල් ලේඛන සහ අත්සන් සකස් කරන්න.",
            "disclaimer": "මෙය AI පූර්ව පරීක්ෂණයක් නොවන ස්ථානීය සූදානම් මගපෙන්වීමකි. අවසාන අනුමැතිය නිලධාරියා සතුය.",
        },
        "tamil": {
            "confidence": (
                "Gemini சரிபார்ப்பு தற்போது கிடைக்காததால், இந்த முடிவு "
                "சேவைப் பட்டியல் அடிப்படையிலான வழிகாட்டலாகும்."
            ),
            "issues": "படம், விரைவு கையொப்பங்கள் அல்லது காலியான பகுதிகளை தானாகச் சரிபார்க்க Gemini சேவை கிடைக்கவில்லை.",
            "next": "படத்தை தெளிவாகப் பார்த்து மூல ஆவணங்கள் மற்றும் தேவையான கையொப்பங்களை தயார்செய்யுங்கள்.",
            "disclaimer": "இது AI பூர்வ சரிபார்ப்பு அல்ல. இறுதி அங்கீகாரம் தொடர்புடைய அதிகாரிக்கு உரியது.",
        },
        "singlish": {
            "confidence": (
                "Gemini document vision is temporarily unavailable, so this "
                "result is a safe checklist-based preparation fallback."
            ),
            "issues": (
                "The uploaded image could not be automatically inspected. "
                "Manually check signatures, dates, filled fields and form clarity."
            ),
            "next": (
                f"Review the {service_title} documents, bring originals and clear copies, "
                "and confirm any missing signatures or dates before visiting."
            ),
            "disclaimer": (
                "This is local preparation guidance, not an official AI document approval. "
                "Final approval rests with the relevant government officer."
            ),
        },
    }[language]

    return GeminiVerificationOutput(
        overall_status="needs_attention",
        confidence_note=copy["confidence"],
        verified_items=[
            "The document image was received and the request completed securely."
        ] if language == "singlish" else [],
        missing_or_incorrect_items=[copy["issues"]],
        missing_supporting_documents=checklist,
        next_steps_summary=copy["next"],
        disclaimer=copy["disclaimer"],
    )


def _build_prompt(service: dict[str, Any], language: LanguageCode) -> str:
    """Build a concise, grounded prompt using the selected service requirements."""
    service_context = {
        "service_id": service["id"],
        "category": service["category"],
        "title": service["title"].get(language) or service["title"].get("singlish"),
        "office": service["office"].get(language) or service["office"].get("singlish"),
        "checklist": [
            {
                "required": item["required"],
                "requirement": item["label"].get(language) or item["label"].get("singlish"),
            }
            for item in service.get("checklist", [])
        ],
        "steps": service.get("steps", {}).get(language)
        or service.get("steps", {}).get("singlish", []),
        "verification_hints": service.get("verification_hints", []),
    }

    return (
        "You are SewaSahaya AI, a Sri Lankan public service form and document "
        "pre-verification assistant.\n\n"
        "TASK:\n"
        "Inspect the attached image strictly against the selected Sri Lankan government "
        "service requirements below. Help the citizen catch missing fields, missing "
        "signatures/dates/stamps, blurry/cropped sections, or mismatched documents "
        "BEFORE they visit the government office.\n\n"
        "RULES:\n"
        "1. Be honest and conservative: never guess or invent text that is unreadable.\n"
        "2. If the image is too blurry, dark, cut off, or clearly unrelated to this "
        "service, set overall_status to 'unreadable' and explain why.\n"
        "3. Set overall_status to 'needs_attention' if any required field, signature, "
        "date, stamp, or clarity issue needs fixing before submission.\n"
        "4. Set overall_status to 'ready' only if the visible form/document looks "
        "legible and properly completed for what is shown.\n"
        "5. Privacy protection: do NOT transcribe sensitive personal numbers (like full "
        "NIC numbers, full birth certificate numbers, or phone numbers) into your output; "
        "refer to fields generically (e.g., 'NIC number field appears filled').\n"
        "6. Never claim official government approval. Include a clear disclaimer that "
        "final approval rests with the relevant government officer.\n"
        f"7. {LANGUAGE_INSTRUCTIONS[language]}\n\n"
        "SELECTED SERVICE REQUIREMENTS:\n"
        f"{json.dumps(service_context, ensure_ascii=False, indent=2)}"
    )


def _call_gemini_sync(
    api_key: str,
    image_bytes: bytes,
    mime_type: str,
    prompt: str,
) -> GeminiVerificationOutput:
    """Synchronous Google GenAI SDK call executed inside a worker thread."""
    client = genai.Client(api_key=api_key)
    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=[image_part, prompt],
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=GeminiVerificationOutput,
        ),
    )

    parsed = getattr(response, "parsed", None)
    if isinstance(parsed, GeminiVerificationOutput):
        return parsed

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise ValueError("Empty response from Gemini model.")
    return GeminiVerificationOutput.model_validate_json(raw_text)


async def verify_document_with_gemini(
    image_bytes: bytes,
    mime_type: str,
    service: dict[str, Any],
    language: LanguageCode,
) -> GeminiVerificationOutput:
    """
    Validate an uploaded form/document image in memory using Gemini 2.5 Flash.

    Raises HTTPException with clean, safe error messages on missing configuration,
    timeouts, or upstream Gemini API errors.
    """
    api_key = get_gemini_api_key()
    if not api_key:
        logger.info(
            "Using local verification fallback (service_id=%s, reason=missing_key)",
            service["id"],
        )
        return build_local_verification_fallback(service, language, "missing_key")

    prompt = _build_prompt(service=service, language=language)
    logger.info(
        "Starting transient Gemini pre-verification (service_id=%s, language=%s, mime_type=%s)",
        service["id"],
        language,
        mime_type,
    )

    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(
                _call_gemini_sync,
                api_key,
                image_bytes,
                mime_type,
                prompt,
            ),
            timeout=GEMINI_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError as exc:
        logger.warning(
            "Gemini verification timed out (service_id=%s, language=%s)",
            service["id"],
            language,
        )
        del exc
        return build_local_verification_fallback(service, language, "timeout")
    except genai_errors.APIError as exc:
        status_code = getattr(exc, "code", None)
        logger.warning(
            "Gemini API error during verification (service_id=%s, upstream_code=%s)",
            service["id"],
            status_code,
        )
        del exc
        return build_local_verification_fallback(service, language, "api_error")
    except (ValidationError, ValueError) as exc:
        logger.warning(
            "Invalid structured output from Gemini (service_id=%s)",
            service["id"],
        )
        del exc
        return build_local_verification_fallback(service, language, "invalid_output")
    except Exception as exc:
        logger.error(
            "Unexpected verification failure (service_id=%s, error_type=%s)",
            service["id"],
            type(exc).__name__,
        )
        del exc
        return build_local_verification_fallback(service, language, "unexpected")

    # Ensure Responsible AI disclaimer is always present and clear.
    if not result.disclaimer.strip():
        result.disclaimer = DEFAULT_DISCLAIMERS[language]

    logger.info(
        "Completed transient Gemini pre-verification (service_id=%s, overall_status=%s)",
        service["id"],
        result.overall_status,
    )
    return result
