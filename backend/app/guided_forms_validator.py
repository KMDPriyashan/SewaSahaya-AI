"""Guided application forms catalog loader and field-level validator."""

import json
import logging
import re
from datetime import date
from functools import lru_cache
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.schemas import (
    GuidedFormDefinition,
    LanguageCode,
    ValidateFieldRequest,
    ValidateFieldResponse,
)

# Never log raw field values or personal data.
logger = logging.getLogger("sewasahaya.guided_forms")

BASE_DIR = Path(__file__).resolve().parent
SERVICES_FILE = BASE_DIR / "data" / "services.json"

NIC_PATTERN = re.compile(r"^(?:\d{9}[VvXx]|\d{12})$")
PHONE_PATTERN = re.compile(r"^(?:0\d{9}|\+94\d{9})$")
INITIALS_DOT_PATTERN = re.compile(r"(?:^|\s)[A-Za-z]\.(?:\s*[A-Za-z]\.)*")
LEADING_SINGLE_LETTERS_PATTERN = re.compile(r"^(?:[A-Za-z]\s+){1,4}[A-Za-z]{2,}")
SINGLE_LETTER_TOKEN_PATTERN = re.compile(r"(?:^|\s)[A-Za-z](?:\s|$)")
DIGITS_OR_SYMBOLS_PATTERN = re.compile(r"[\d@#$%^&*_=+<>?/\\|{}[\]~]")

MESSAGES: dict[LanguageCode, dict[str, str]] = {
    "sinhala": {
        "required": "මෙම කොටුව අත්‍යවශ්‍ය වේ — කරුණාකර සම්පූර්ණ කරන්න.",
        "optional_empty": "විකල්ප කොටුවකි.",
        "initials_in_full_name": "මුලකුරු (උදා: K.M. Perera) වෙනුවට සම්පූර්ණ නම මුල සිට අගට ලියන්න.",
        "initials_suggestion": "උදාහරණය: 'කසුන් මධුශංක පෙරේරා' ලෙස සියලුම නම් සම්පූර්ණයෙන් ලියන්න.",
        "invalid_chars_name": "නම තුළ අංක හෝ විශේෂ සංකේත ඇතුළත් නොකරන්න.",
        "single_word_name": "සම්පූර්ණ නම සඳහා පළමු නම සහ වාසගම ඇතුළුව අවම වශයෙන් වචන 2ක් ලියන්න.",
        "full_name_ok": "සම්පූර්ණ නම පැහැදිලිව සහ නිවැරදි ආකෘතියෙන් ඇත.",
        "initials_need_surname": "මුලකුරු සමඟ වාසගම ද ඇතුළත් කරන්න (උදා: K.M. පෙරේරා).",
        "initials_looks_full": "මෙහි මුලකුරු වෙනුවට සම්පූර්ණ නම් ලියා ඇති බව පෙනේ; අවශ්‍ය නම් K.M. පෙරේරා ලෙස කෙටි කරන්න.",
        "initials_ok": "මුලකුරු සමඟ නම නිවැරදි ආකෘතියෙන් ඇත.",
        "invalid_date": "වලංගු නොවන දිනයකි. YYYY-MM-DD ආකෘතියෙන් නිවැරදි දිනය තෝරන්න.",
        "date_too_old": "කරුණාකර 1900 ට පසු වලංගු දිනයක් ඇතුළත් කරන්න.",
        "date_future_err": "අනාගත දිනයක් ඇතුළත් කළ නොහැක — අද හෝ පෙර දිනයක් තෝරන්න.",
        "date_past_err": "හමුවීම සඳහා අද හෝ ඉදිරි දිනයක් තෝරන්න.",
        "event_before_dob": "මෙම දිනය උපන් දිනයට පෙර විය නොහැක.",
        "date_ok": "දිනය වලංගු වේ.",
        "nic_invalid": "NIC අංකය වලංගු නැත. අංක 9+V/X (951234567V) හෝ අංක 12 (199512345678) භාවිතා කරන්න.",
        "nic_dob_mismatch": "NIC අංකයේ උපන් වර්ෂය සහ ඔබ ඇතුළත් කළ උපන් දිනය නොගැලපෙන බව පෙනේ.",
        "nic_ok": "NIC අංක ආකෘතිය නිවැරදි වේ.",
        "phone_invalid": "ශ්‍රී ලංකා දුරකථන අංකය අංක 10කින් (07XXXXXXXX හෝ +947XXXXXXXX) ඇතුළත් කරන්න.",
        "phone_ok": "දුරකථන අංකය වලංගු වේ.",
        "address_short": "නිවසේ අංකය, පාර සහ නගරය ඇතුළත් සම්පූර්ණ ලිපිනයක් ලියන්න.",
        "address_ok": "ලිපිනය පැහැදිලිව ඇතුළත් කර ඇත.",
        "too_short": "කරුණාකර පැහැදිලි විස්තරයක් ඇතුළත් කරන්න.",
        "field_ok": "නිවැරදිව සම්පූර්ණ කර ඇත.",
    },
    "tamil": {
        "required": "இந்தப் பகுதி கட்டாயமானது — தயவுசெய்து நிரப்பவும்.",
        "optional_empty": "விருப்பப் பகுதி.",
        "initials_in_full_name": "முதலெழுத்துக்களுக்கு (உ-ம்: K.M. Perera) பதிலாக அனைத்துப் பெயர்களையும் முழுமையாக எழுதுங்கள்.",
        "initials_suggestion": "உதாரணம்: 'Kasun Madushanka Perera' என முழுப் பெயரை எழுதவும்.",
        "invalid_chars_name": "பெயரில் எண்கள் அல்லது சிறப்புக் குறியீடுகளைத் தவிர்க்கவும்.",
        "single_word_name": "முழுப் பெயரில் முதல் பெயர் மற்றும் குடும்பப் பெயர் உட்பட குறைந்தது 2 சொற்களாவது இருக்க வேண்டும்.",
        "full_name_ok": "முழுப் பெயர் சரியான வடிவத்தில் உள்ளது.",
        "initials_need_surname": "முதலெழுத்துக்களுடன் குடும்பப் பெயரையும் சேர்க்கவும் (உ-ம்: K.M. Perera).",
        "initials_looks_full": "முதலெழுத்துக்கள் இல்லாமல் முழுப் பெயர் உள்ளதாகத் தெரிகிறது; தேவையானால் K.M. Perera போல் சுருக்கவும்.",
        "initials_ok": "முதலெழுத்துக்களுடன் பெயர் சரியாக உள்ளது.",
        "invalid_date": "செல்லுபடியாகாத தேதி. YYYY-MM-DD வடிவத்தில் சரியான தேதியைத் தேர்ந்தெடுக்கவும்.",
        "date_too_old": "1900-க்குப் பிந்தைய செல்லுபடியாகும் தேதியை உள்ளிடவும்.",
        "date_future_err": "எதிர்காலத் தேதியை உள்ளிட முடியாது — இன்று அல்லது முந்தைய தேதியைத் தேர்ந்தெடுக்கவும்.",
        "date_past_err": "சந்திப்பிற்கு இன்று அல்லது எதிர்காலத் தேதியைத் தேர்ந்தெடுக்கவும்.",
        "event_before_dob": "இந்தத் தேதி பிறந்த தேதிக்கு முந்தியதாக இருக்க முடியாது.",
        "date_ok": "தேதி செல்லுபடியாகும்.",
        "nic_invalid": "NIC வடிவம் தவறானது. 9 இலக்கம்+V/X (951234567V) அல்லது 12 இலக்கம் (199512345678) உள்ளிடவும்.",
        "nic_dob_mismatch": "NIC இலக்கத்தில் உள்ள பிறந்த ஆண்டு உங்கள் பிறந்த தேதியுடன் பொருந்தவில்லை போல் தெரிகிறது.",
        "nic_ok": "NIC இலக்க வடிவம் சரியானது.",
        "phone_invalid": "சரியான 10 இலக்க இலங்கை தொலைபேசி எண்ணை (07XXXXXXXX அல்லது +947XXXXXXXX) உள்ளிடவும்.",
        "phone_ok": "தொலைபேசி எண் சரியானது.",
        "address_short": "வீட்டு இலக்கம், வீதி மற்றும் நகரத்துடன் முழு முகவரியை எழுதவும்.",
        "address_ok": "முகவரி தெளிவாக உள்ளது.",
        "too_short": "தயவுசெய்து தெளிவான தகவலை உள்ளிடவும்.",
        "field_ok": "சரியாக நிரப்பப்பட்டுள்ளது.",
    },
    "singlish": {
        "required": "Me field eka required — please fill karanna.",
        "optional_empty": "Optional field ekaki.",
        "initials_in_full_name": "Initials (e.g. K.M. Perera) use karanna epa — okkoma names full widiyata liyanna.",
        "initials_suggestion": "Example: 'K.M. Perera' wenuwata 'Kasun Madushanka Perera' kiyala full name eka liyanna.",
        "invalid_chars_name": "Name eka athule numbers ho special symbols danna epa.",
        "single_word_name": "Full name ekata first name saha surname ekka words 2k wath liyanna.",
        "full_name_ok": "Full name eka hariyatama thiyenawa.",
        "initials_need_surname": "Initials ekka surname ekath danna (e.g. K.M. Perera).",
        "initials_looks_full": "Initials nathuwa full name ekama dala thiyena bawai penenne; ona nam 'K.M. Perera' wage format ekata hadanna.",
        "initials_ok": "Name with initials hariyatama thiyenawa.",
        "invalid_date": "Valid date ekak nemei. YYYY-MM-DD format eken hari date ekak select karanna.",
        "date_too_old": "1900 ta passe valid date ekak danna.",
        "date_future_err": "Future date ekak danna baha — ada ho parana date ekak select karanna.",
        "date_past_err": "Appointment ekata ada ho issarahata thiyena date ekak select karanna.",
        "event_before_dob": "Me date eka Date of Birth ekata kalin wenna baha.",
        "date_ok": "Date eka hari.",
        "nic_invalid": "NIC format eka weradi. Old 9 digits+V/X (951234567V) ho new 12 digits (199512345678) danna.",
        "nic_dob_mismatch": "NIC eke birth year eka saha Date of Birth eka match wenne nathi bawai penenne — poddak check karanna.",
        "nic_ok": "NIC format eka hari.",
        "phone_invalid": "Valid Sri Lankan 10-digit phone number ekak danna (07XXXXXXXX or +947XXXXXXXX).",
        "phone_ok": "Phone number eka hari.",
        "address_short": "House number, road, saha town ekka full address eka liyanna.",
        "address_ok": "Address eka clear.",
        "too_short": "Poddak thawa detail ekka fill karanna.",
        "field_ok": "Hariyatama fill karala thiyenawa.",
    },
}


@lru_cache(maxsize=1)
def _load_guided_forms() -> list[dict[str, Any]]:
    """Read and validate guided_forms definitions from services.json."""
    if not SERVICES_FILE.exists():
        raise HTTPException(status_code=500, detail="services.json data file not found.")

    try:
        with SERVICES_FILE.open("r", encoding="utf-8") as f:
            payload = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=500, detail="Failed to load guided forms catalog."
        ) from exc

    raw_forms = payload.get("guided_forms", [])
    if not isinstance(raw_forms, list):
        raise HTTPException(
            status_code=500,
            detail="Invalid format in services.json: 'guided_forms' list expected.",
        )

    return [GuidedFormDefinition.model_validate(item).model_dump() for item in raw_forms]


def get_all_guided_forms() -> list[dict[str, Any]]:
    """Return all configured Sri Lankan guided application forms."""
    return _load_guided_forms()


def _find_form_and_field(form_id: str, field_id: str) -> dict[str, Any]:
    """Lookup field definition for a form or raise HTTP 404."""
    for form in _load_guided_forms():
        if form["id"] == form_id:
            for field in form.get("fields", []):
                if field["id"] == field_id:
                    return field
            raise HTTPException(
                status_code=404,
                detail=f"Unknown field_id '{field_id}' for form '{form_id}'.",
            )
    raise HTTPException(status_code=404, detail=f"Unknown form_id '{form_id}'.")


def _parse_iso_date(raw: str) -> date | None:
    try:
        return date.fromisoformat(raw.strip())
    except ValueError:
        return None


def validate_guided_field(payload: ValidateFieldRequest) -> ValidateFieldResponse:
    """Validate a single guided-form field deterministically without logging PII."""
    field = _find_form_and_field(payload.form_id.strip(), payload.field_id.strip())
    msg = MESSAGES[payload.language]
    value = payload.value.strip()
    required = bool(field.get("required", True))
    rule = field.get("rule", "non_empty")

    def result(
        valid: bool, status: str, message: str, suggestion: str = ""
    ) -> ValidateFieldResponse:
        logger.info(
            "Validated guided field (form_id=%s, field_id=%s, status=%s)",
            payload.form_id,
            payload.field_id,
            status,
        )
        return ValidateFieldResponse(
            form_id=payload.form_id,
            field_id=payload.field_id,
            valid=valid,
            status=status,  # type: ignore[arg-type]
            message=message,
            suggestion=suggestion,
            source="rules",
        )

    if not value:
        if required:
            return result(False, "error", msg["required"])
        return result(True, "valid", msg["optional_empty"])

    if rule == "full_name":
        if DIGITS_OR_SYMBOLS_PATTERN.search(value):
            return result(False, "error", msg["invalid_chars_name"])
        if (
            INITIALS_DOT_PATTERN.search(value)
            or LEADING_SINGLE_LETTERS_PATTERN.match(value)
            or SINGLE_LETTER_TOKEN_PATTERN.search(value)
        ):
            return result(
                False,
                "error",
                msg["initials_in_full_name"],
                msg["initials_suggestion"],
            )
        words = [w for w in value.split() if w]
        if len(words) < 2:
            return result(False, "warning", msg["single_word_name"], msg["initials_suggestion"])
        return result(True, "valid", msg["full_name_ok"])

    if rule == "initials_name":
        if DIGITS_OR_SYMBOLS_PATTERN.search(value):
            return result(False, "error", msg["invalid_chars_name"])
        words = [w for w in value.replace(".", ". ").split() if w]
        if len(words) < 2:
            return result(False, "error", msg["initials_need_surname"])
        has_initial = bool(re.search(r"(?:^|\s)[A-Za-z]\.?(?:\s|$)", value))
        if not has_initial and len(words) >= 3:
            return result(True, "warning", msg["initials_looks_full"])
        return result(True, "valid", msg["initials_ok"])

    if rule in ("past_date", "event_date", "future_or_today_date"):
        parsed = _parse_iso_date(value)
        if not parsed:
            return result(False, "error", msg["invalid_date"])
        today = date.today()
        if parsed < date(1900, 1, 1):
            return result(False, "error", msg["date_too_old"])
        if rule in ("past_date", "event_date") and parsed > today:
            return result(False, "error", msg["date_future_err"])
        if rule == "future_or_today_date" and parsed < today:
            return result(False, "error", msg["date_past_err"])
        if rule == "event_date":
            dob_raw = payload.context_fields.get("date_of_birth", "")
            dob = _parse_iso_date(dob_raw) if dob_raw else None
            if dob and parsed < dob:
                return result(False, "error", msg["event_before_dob"])
        return result(True, "valid", msg["date_ok"])

    if rule == "sri_lanka_nic":
        cleaned = value.replace(" ", "")
        if not NIC_PATTERN.match(cleaned):
            return result(False, "error", msg["nic_invalid"])
        dob_raw = payload.context_fields.get("date_of_birth", "")
        dob = _parse_iso_date(dob_raw) if dob_raw else None
        if dob:
            dob_year = str(dob.year)
            if len(cleaned) == 12 and cleaned[:4] != dob_year:
                return result(True, "warning", msg["nic_dob_mismatch"])
            if len(cleaned) == 10 and cleaned[:2] != dob_year[2:]:
                return result(True, "warning", msg["nic_dob_mismatch"])
        return result(True, "valid", msg["nic_ok"])

    if rule == "sri_lanka_phone":
        cleaned = re.sub(r"[\s-]", "", value)
        if not PHONE_PATTERN.match(cleaned):
            return result(False, "error", msg["phone_invalid"])
        return result(True, "valid", msg["phone_ok"])

    if rule == "address":
        parts = [p for p in re.split(r"[\s,]+", value) if p]
        if len(value) < 8 or len(parts) < 2:
            return result(False, "error", msg["address_short"])
        return result(True, "valid", msg["address_ok"])

    if len(value) < 2:
        return result(False, "error", msg["too_short"])
    return result(True, "valid", msg["field_ok"])
