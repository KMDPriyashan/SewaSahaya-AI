"""Real-Time AI/Heuristic Field Assistant for SewaSahaya AI Guided Forms."""

import asyncio
import json
import logging
import re
from datetime import date
from typing import Any

from google import genai
from google.genai import types

from app.gemini_verifier import GEMINI_MODEL, LANGUAGE_INSTRUCTIONS, get_gemini_api_key
from app.schemas import (
    FieldAssistRequest,
    FieldAssistResponse,
    GeminiFieldAssistOutput,
    LanguageCode,
)

# Strictly never log current_value or personal details.
logger = logging.getLogger("sewasahaya.field_assist")

FIELD_ASSIST_TIMEOUT_SECONDS = 10.0

NIC_PATTERN = re.compile(r"^(?:\d{9}[VvXx]|\d{12})$")
PHONE_PATTERN = re.compile(r"^(?:0\d{9}|\+94\d{9})$")
INITIALS_DOT_PATTERN = re.compile(r"(?:^|\s)[A-Za-z]\.(?:\s*[A-Za-z]\.)*")
LEADING_SINGLE_LETTERS_PATTERN = re.compile(r"^(?:[A-Za-z]\s+){1,4}[A-Za-z]{2,}")
SINGLE_LETTER_TOKEN_PATTERN = re.compile(r"(?:^|\s)[A-Za-z](?:\s|$)")
DIGITS_OR_SYMBOLS_PATTERN = re.compile(r"[\d@#$%^&*_=+<>?/\\|{}[\]~]")

SAMPLE_PATTERNS: dict[str, str] = {
    "full_name": "Nimal Bandara Rathnayake",
    "initials_name": "N.B. Rathnayake",
    "past_date": "1998-08-25",
    "event_date": "2022-06-14",
    "future_or_today_date": date.today().isoformat(),
    "sri_lanka_nic": "199823801234",
    "sri_lanka_phone": "0771234567",
    "address": "No 45, Temple Road, Kandy",
    "non_empty": "Castle Street Hospital, Colombo 08",
}

HEURISTIC_COPY: dict[LanguageCode, dict[str, str]] = {
    "sinhala": {
        "empty_reason": "මෙම කොටුව තවම හිස්ව පවතී.",
        "empty_hint": "කරුණාකර ආදර්ශ ආකෘතිය අනුව මෙම කොටුව සම්පූර්ණ කරන්න.",
        "full_name_initials": "සම්පූර්ණ නම සඳහා මුලකුරු (K.M. Perera) භාවිතා නොකළ යුතුය.",
        "full_name_initials_hint": "මුල් නම, මැද නම සහ වාසගම සියල්ලම සම්පූර්ණයෙන් ලියන්න.",
        "full_name_symbols": "නමක අංක හෝ විශේෂ සංකේත තිබිය නොහැක.",
        "full_name_short": "සම්පූර්ණ නම සඳහා අවම වශයෙන් පළමු නම සහ වාසගම ලියන්න.",
        "full_name_ok": "සම්පූර්ණ නම පැහැදිලිව සහ නිවැරදි ආකෘතියෙන් ගැලපේ.",
        "initials_need_two": "මුලකුරු සමඟ වාසගම ඇතුළත් කරන්න.",
        "initials_ok": "මුලකුරු සමඟ නම නිවැරදි ආකෘතියෙන් ඇත.",
        "date_invalid": "දිනයේ ආකෘතිය හෝ අගය වලංගු නැත.",
        "date_hint": "YYYY-MM-DD (උදා: 1998-08-25) ලෙස නිවැරදි දිනය තෝරන්න.",
        "date_future": "මෙම කොටුව සඳහා අනාගත දිනයක් යෙදිය නොහැක.",
        "date_past": "හමුවීම් දිනය අද හෝ ඉදිරි දිනයක් විය යුතුය.",
        "date_ok": "දිනය නිවැරදි ආකෘතියෙන් ඇත.",
        "nic_invalid": "NIC අංකය පැරණි (අංක 9+V/X) හෝ නව (අංක 12) ආකෘතියට නොගැලපේ.",
        "nic_hint": "හිස්තැන් නොමැතිව 951234567V හෝ 199512345678 ලෙස ලියන්න.",
        "nic_ok": "NIC අංකය නිවැරදි ආකෘතියෙන් ඇත.",
        "phone_invalid": "ශ්‍රී ලංකා දුරකථන අංකය අංක 10කින් තිබිය යුතුය.",
        "phone_hint": "07XXXXXXXX හෝ +947XXXXXXXX ලෙස ඇතුළත් කරන්න.",
        "phone_ok": "දුරකථන අංකය ගැලපේ.",
        "address_short": "ලිපිනය ඉතා කෙටියි — නිවසේ අංකය, පාර සහ නගරය ඇතුළත් කරන්න.",
        "address_ok": "ලිපිනය පැහැදිලිව ඇත.",
        "mismatch_numeric": "මෙම විස්තර කොටුවට අංක පමණක් ඇතුළත් කිරීම නොගැලපෙන බව පෙනේ.",
        "mismatch_hint": "මෙම කොටුවේ අරමුණට ගැලපෙන වචන වලින් පිළිතුර ලියන්න.",
        "too_short": "කරුණාකර අවම වශයෙන් අකුරු 2ක් හෝ වැඩි විස්තරයක් ඇතුළත් කරන්න.",
        "generic_ok": "ඇතුළත් කළ අගය මෙම කොටුවට හොඳින් ගැලපේ.",
    },
    "tamil": {
        "empty_reason": "இந்தப் பகுதி இன்னும் காலியாக உள்ளது.",
        "empty_hint": "கீழே உள்ள மாதிரி வடிவத்தைப் பின்பற்றி நிரப்பவும்.",
        "full_name_initials": "முழுப் பெயரில் முதலெழுத்துக்களை (K.M. Perera) பயன்படுத்தக் கூடாது.",
        "full_name_initials_hint": "முதல் பெயர், நடுப்பெயர் மற்றும் குடும்பப் பெயர் அனைத்தையும் முழுமையாக எழுதுங்கள்.",
        "full_name_symbols": "பெயரில் எண்கள் அல்லது சிறப்புக் குறியீடுகள் இருக்கக் கூடாது.",
        "full_name_short": "முழுப் பெயரில் குறைந்தது முதல் பெயர் மற்றும் குடும்பப் பெயரை எழுதுங்கள்.",
        "full_name_ok": "முழுப் பெயர் சரியான வடிவத்தில் உள்ளது.",
        "initials_need_two": "முதலெழுத்துக்களுடன் குடும்பப் பெயரையும் சேர்க்கவும்.",
        "initials_ok": "முதலெழுத்துக்களுடன் பெயர் சரியாக உள்ளது.",
        "date_invalid": "தேதி வடிவம் அல்லது மதிப்பு செல்லுபடியாகாதது.",
        "date_hint": "YYYY-MM-DD (உ-ம்: 1998-08-25) வடிவத்தில் சரியான தேதியைத் தேர்ந்தெடுக்கவும்.",
        "date_future": "இந்தப் பகுதிக்கு எதிர்காலத் தேதியை உள்ளிட முடியாது.",
        "date_past": "சந்திப்பு தேதி இன்று அல்லது எதிர்காலத் தேதியாக இருக்க வேண்டும்.",
        "date_ok": "தேதி சரியான வடிவத்தில் உள்ளது.",
        "nic_invalid": "NIC எண் பழைய (9 இலக்கம்+V/X) அல்லது புதிய (12 இலக்கம்) வடிவத்திற்குப் பொருந்தவில்லை.",
        "nic_hint": "இடைவெளி இன்றி 951234567V அல்லது 199512345678 என உள்ளிடவும்.",
        "nic_ok": "NIC இலக்க வடிவம் சரியானது.",
        "phone_invalid": "இலங்கை தொலைபேசி எண் 10 இலக்கங்களில் இருக்க வேண்டும்.",
        "phone_hint": "07XXXXXXXX அல்லது +947XXXXXXXX என உள்ளிடவும்.",
        "phone_ok": "தொலைபேசி எண் பொருத்தமானது.",
        "address_short": "முகவரி மிகவும் சுருக்கமாக உள்ளது — வீட்டு எண், வீதி, நகரத்தைச் சேர்க்கவும்.",
        "address_ok": "முகவரி தெளிவாக உள்ளது.",
        "mismatch_numeric": "இந்த உரைப் பகுதியில் எண்களை மட்டும் உள்ளிடுவது பொருத்தமற்றதாகத் தெரிகிறது.",
        "mismatch_hint": "இந்தப் பகுதியின் நோக்கத்திற்கு ஏற்ப தெளிவான சொற்களில் எழுதவும்.",
        "too_short": "குறைந்தது 2 எழுத்துக்களுக்கு மேல் தெளிவான தகவலை உள்ளிடவும்.",
        "generic_ok": "உள்ளிட்ட தகவல் இந்தப் பகுதிக்கு நன்றாகப் பொருந்துகிறது.",
    },
    "singlish": {
        "empty_reason": "Me field eka thama empty.",
        "empty_hint": "Pahala example format eka balala hari details fill karanna.",
        "full_name_initials": "Full Name field ekata initials (e.g. K.M. Perera) danna baha.",
        "full_name_initials_hint": "First name, middle name, saha surname okkoma sampoornayen liyanna (First Middle Surname).",
        "full_name_symbols": "Name ekaka numbers ho special symbols thiyenna baha.",
        "full_name_short": "Full name ekata adu gane first name saha surname (words 2k) liyanna.",
        "full_name_ok": "Full name eka me field ekata hariyatama match wenawa.",
        "initials_need_two": "Initials ekka surname ekath danna.",
        "initials_ok": "Name with initials hari format eke thiyenawa.",
        "date_invalid": "Date format eka ho date eka hari naha.",
        "date_hint": "YYYY-MM-DD (e.g. 1998-08-25) widiyata hari date ekak select karanna.",
        "date_future": "Me field ekata future date ekak danna baha.",
        "date_past": "Appointment date eka ada ho issarahata thiyena date ekak wenna ona.",
        "date_ok": "Date eka hariyatama match wenawa.",
        "nic_invalid": "NIC format eka weradi — old 9 digits+V/X ho new 12 digits wenna ona.",
        "nic_hint": "Spaces nathuwa 951234567V ho 199512345678 widiyata enter karanna.",
        "nic_ok": "NIC number format eka hari.",
        "phone_invalid": "Sri Lankan phone number eka 10 digits wenna ona.",
        "phone_hint": "07XXXXXXXX ho +947XXXXXXXX widiyata danna.",
        "phone_ok": "Phone number eka hari.",
        "address_short": "Address eka podi wadi — house number, road, saha town ekka liyanna.",
        "address_ok": "Address eka clear saha complete.",
        "mismatch_numeric": "Me text field ekata numbers witharak dala thiyena bawai penenne.",
        "mismatch_hint": "Field label eke illana widiyata clear words walin answer eka liyanna.",
        "too_short": "Poddak thawa detail ekka (2+ characters) fill karanna.",
        "generic_ok": "Me answer eka field eke purpose ekata hodata match wenawa.",
    },
}


def _sample_for_request(req: FieldAssistRequest) -> str:
    if req.field_id == "place_of_birth":
        return "Castle Street Hospital, Colombo 08"
    if req.field_id == "place_of_death":
        return "National Hospital, Colombo"
    if req.field_id == "service_purpose":
        return "Residence certificate counter-signature"
    if req.field_id == "gn_division":
        return "482B Kaduwela North"
    if req.field_id == "birth_cert_number":
        return "12458"
    return SAMPLE_PATTERNS.get(req.field_rule, "Nimal Bandara Rathnayake")


def run_heuristic_field_check(req: FieldAssistRequest) -> FieldAssistResponse:
    """Fast, deterministic field fit check in memory."""
    copy = HEURISTIC_COPY[req.language]
    value = req.current_value.strip()
    rule = req.field_rule or "non_empty"
    sample = _sample_for_request(req)

    def make(is_valid: bool, reason: str, hint: str) -> FieldAssistResponse:
        return FieldAssistResponse(
            field_id=req.field_id,
            is_valid_fit=is_valid,
            issue_reason=reason,
            suggested_correction_hint=hint,
            sample_pattern=sample,
            source="heuristic",
        )

    if not value:
        return make(False, copy["empty_reason"], copy["empty_hint"])

    if rule == "full_name":
        if DIGITS_OR_SYMBOLS_PATTERN.search(value):
            return make(False, copy["full_name_symbols"], copy["full_name_initials_hint"])
        if (
            INITIALS_DOT_PATTERN.search(value)
            or LEADING_SINGLE_LETTERS_PATTERN.match(value)
            or SINGLE_LETTER_TOKEN_PATTERN.search(value)
        ):
            return make(False, copy["full_name_initials"], copy["full_name_initials_hint"])
        if len(value.split()) < 2:
            return make(False, copy["full_name_short"], copy["full_name_initials_hint"])
        return make(True, copy["full_name_ok"], copy["full_name_initials_hint"])

    if rule == "initials_name":
        if DIGITS_OR_SYMBOLS_PATTERN.search(value):
            return make(False, copy["full_name_symbols"], copy["initials_need_two"])
        parts = [p for p in value.replace(".", ". ").split() if p]
        if len(parts) < 2:
            return make(False, copy["initials_need_two"], copy["initials_need_two"])
        return make(True, copy["initials_ok"], copy["initials_need_two"])

    if rule in ("past_date", "event_date", "future_or_today_date"):
        try:
            parsed = date.fromisoformat(value)
        except ValueError:
            return make(False, copy["date_invalid"], copy["date_hint"])
        today = date.today()
        if parsed < date(1900, 1, 1):
            return make(False, copy["date_invalid"], copy["date_hint"])
        if rule in ("past_date", "event_date") and parsed > today:
            return make(False, copy["date_future"], copy["date_hint"])
        if rule == "future_or_today_date" and parsed < today:
            return make(False, copy["date_past"], copy["date_hint"])
        return make(True, copy["date_ok"], copy["date_hint"])

    if rule == "sri_lanka_nic":
        cleaned = value.replace(" ", "")
        if not NIC_PATTERN.match(cleaned):
            return make(False, copy["nic_invalid"], copy["nic_hint"])
        return make(True, copy["nic_ok"], copy["nic_hint"])

    if rule == "sri_lanka_phone":
        cleaned = re.sub(r"[\s-]", "", value)
        if not PHONE_PATTERN.match(cleaned):
            return make(False, copy["phone_invalid"], copy["phone_hint"])
        return make(True, copy["phone_ok"], copy["phone_hint"])

    if rule == "address":
        parts = [p for p in re.split(r"[\s,]+", value) if p]
        if len(value) < 8 or len(parts) < 2:
            return make(False, copy["address_short"], copy["address_short"])
        return make(True, copy["address_ok"], copy["address_short"])

    if len(value) < 2:
        return make(False, copy["too_short"], copy["mismatch_hint"])

    if req.field_id in ("place_of_birth", "place_of_death", "service_purpose", "marriage_division"):
        if value.isdigit() or NIC_PATTERN.match(value) or PHONE_PATTERN.match(value):
            return make(False, copy["mismatch_numeric"], copy["mismatch_hint"])

    return make(True, copy["generic_ok"], copy["mismatch_hint"])


def _call_gemini_field_assist_sync(
    api_key: str,
    req: FieldAssistRequest,
    heuristic: FieldAssistResponse,
) -> GeminiFieldAssistOutput:
    """Synchronous Gemini 2.5 Flash check for field semantic fit & format hints."""
    client = genai.Client(api_key=api_key)
    context = {
        "service_title": req.service_title,
        "field_id": req.field_id,
        "field_label": req.field_label,
        "field_rule": req.field_rule,
        "expected_format": req.expected_format,
        "heuristic_precheck_valid": heuristic.is_valid_fit,
        "heuristic_reason": heuristic.issue_reason,
        "current_value": req.current_value.strip(),
    }

    prompt = (
        "You are SewaSahaya AI's Real-Time Form Field Assistant for Sri Lankan "
        "government application forms.\n\n"
        "TASK:\n"
        "Evaluate whether `current_value` is a realistic, properly formatted fit for "
        "`field_label` in `service_title`.\n\n"
        "RULES:\n"
        "1. If `field_rule` is 'full_name', reject initials (e.g., 'K.M. Perera') and "
        "explain that all names must be written in full.\n"
        "2. Check for mismatched field types (e.g., typing a phone number, NIC, gibberish, "
        "or an irrelevant phrase into a place, purpose, or name field).\n"
        "3. Never fabricate real personal PII. Use safe generic Sri Lankan example patterns "
        "for `sample_pattern` (like 'Nimal Bandara Rathnayake' or '1998-08-25').\n"
        "4. Keep `issue_reason` and `suggested_correction_hint` concise (1-2 short sentences).\n"
        f"5. {LANGUAGE_INSTRUCTIONS[req.language]}\n\n"
        "FIELD INPUT:\n"
        f"{json.dumps(context, ensure_ascii=False)}"
    )

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.1,
            response_mime_type="application/json",
            response_schema=GeminiFieldAssistOutput,
        ),
    )

    parsed = getattr(response, "parsed", None)
    if isinstance(parsed, GeminiFieldAssistOutput):
        return parsed

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise ValueError("Empty response from Gemini field assistant.")
    return GeminiFieldAssistOutput.model_validate_json(raw_text)


async def assist_guided_field(req: FieldAssistRequest) -> FieldAssistResponse:
    """
    Run fast heuristic check, then optionally refine with Gemini 2.5 Flash.

    Falls back cleanly to the heuristic response if GEMINI_API_KEY is unset,
    current_value is under 2 characters, or Gemini times out / errors.
    """
    heuristic = run_heuristic_field_check(req)
    api_key = get_gemini_api_key()
    value_len = len(req.current_value.strip())

    if not api_key or value_len < 2:
        logger.info(
            "Field assist completed locally (field_id=%s, rule=%s, is_valid_fit=%s)",
            req.field_id,
            req.field_rule,
            heuristic.is_valid_fit,
        )
        return heuristic

    try:
        ai_result = await asyncio.wait_for(
            asyncio.to_thread(_call_gemini_field_assist_sync, api_key, req, heuristic),
            timeout=FIELD_ASSIST_TIMEOUT_SECONDS,
        )
        # Keep strict deterministic format constraints authoritative if heuristic caught an error.
        is_fit = bool(ai_result.is_valid_fit and heuristic.is_valid_fit)
        sample = ai_result.sample_pattern.strip() or heuristic.sample_pattern
        logger.info(
            "Field assist completed via Gemini (field_id=%s, rule=%s, is_valid_fit=%s)",
            req.field_id,
            req.field_rule,
            is_fit,
        )
        return FieldAssistResponse(
            field_id=req.field_id,
            is_valid_fit=is_fit,
            issue_reason=ai_result.issue_reason.strip() or heuristic.issue_reason,
            suggested_correction_hint=(
                ai_result.suggested_correction_hint.strip()
                or heuristic.suggested_correction_hint
            ),
            sample_pattern=sample,
            source="gemini",
        )
    except Exception as exc:
        logger.warning(
            "Gemini field assist fallback to heuristic (field_id=%s, error_type=%s)",
            req.field_id,
            type(exc).__name__,
        )
        return heuristic
