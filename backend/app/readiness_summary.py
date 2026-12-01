"""Builder for the localized Counter Readiness Summary."""

from typing import Any

from app.schemas import (
    CounterReadinessSummary,
    GeminiVerificationOutput,
    LanguageCode,
    OverallStatus,
)

STATUS_LABELS: dict[LanguageCode, dict[OverallStatus, str]] = {
    "sinhala": {
        "ready": "කවුන්ටරයට ඉදිරිපත් කිරීමට සූදානම්",
        "needs_attention": "කවුන්ටරයට යාමට පෙර සකස් කළ යුතුයි",
        "unreadable": "ඡායාරූපය පැහැදිලි නැත — නැවත පරීක්ෂා කරන්න",
    },
    "tamil": {
        "ready": "கவுண்டரில் சமர்ப்பிக்கத் தயார்",
        "needs_attention": "கவுண்டருக்குச் செல்லும் முன் சரிசெய்ய வேண்டும்",
        "unreadable": "புகைப்படம் தெளிவாக இல்லை — மீண்டும் சரிபார்க்கவும்",
    },
    "singlish": {
        "ready": "Ready for Counter",
        "needs_attention": "Fix / Prepare Before Visiting Counter",
        "unreadable": "Unreadable Photo — Retake & Recheck",
    },
}

SECTION_LABELS: dict[LanguageCode, dict[str, str]] = {
    "sinhala": {
        "heading": "SewaSahaya AI — කවුන්ටර සූදානම් සාරාංශය",
        "service": "සේවාව",
        "office": "කාර්යාලය",
        "status": "තත්ත්වය",
        "verified": "තහවුරු වූ හා සූදානම් කරුණු",
        "fix_or_bring": "කවුන්ටරයට පෙර සකස් කළ යුතු හෝ රැගෙන යා යුතු දේ",
        "checklist": "රැගෙන යා යුතු ලේඛන ලැයිස්තුව",
        "required": "අත්‍යවශ්‍යයි",
        "optional": "විකල්ප",
        "none_verified": "පැහැදිලිව තහවුරු වූ කරුණු හඳුනා නොගැනුණි.",
        "none_issues": "පෙනෙන ප්‍රධාන අඩුපාඩු හමු නොවීය.",
    },
    "tamil": {
        "heading": "SewaSahaya AI — கவுண்டர் தயார்நிலைச் சுருக்கம்",
        "service": "சேவை",
        "office": "அலுவலகம்",
        "status": "நிலை",
        "verified": "உறுதிப்படுத்தப்பட்ட & தயாரான விவரங்கள்",
        "fix_or_bring": "கவுண்டருக்கு முன் சரிசெய்ய அல்லது கொண்டு வர வேண்டியவை",
        "checklist": "ஆவண சரிபார்ப்புப் பட்டியல்",
        "required": "கட்டாயம்",
        "optional": "விருப்பம்",
        "none_verified": "தெளிவாக உறுதிப்படுத்தப்பட்ட விவரங்கள் இல்லை.",
        "none_issues": "முக்கிய குறைபாடுகள் எதுவும் கண்டறியப்படவில்லை.",
    },
    "singlish": {
        "heading": "SewaSahaya AI — Counter Readiness Summary",
        "service": "Service",
        "office": "Office",
        "status": "Status",
        "verified": "Verified & Ready",
        "fix_or_bring": "Fix or Bring Before Counter",
        "checklist": "Printable / Copyable Document Checklist",
        "required": "Required",
        "optional": "Optional",
        "none_verified": "No clearly verified fields detected.",
        "none_issues": "No obvious missing items spotted.",
    },
}


def build_counter_readiness_summary(
    service: dict[str, Any],
    language: LanguageCode,
    verification: GeminiVerificationOutput,
) -> CounterReadinessSummary:
    """Create a concise, copyable/printable summary from verification output."""
    labels = SECTION_LABELS[language]
    service_title = service["title"].get(language) or service["title"].get("singlish", "")
    office_name = service["office"].get(language) or service["office"].get("singlish", "")
    status_label = STATUS_LABELS[language][verification.overall_status]

    verified_and_ready = list(verification.verified_items)

    # Combine missing/incorrect form fields and supporting document reminders without duplicates.
    must_fix_or_bring: list[str] = []
    seen: set[str] = set()
    for entry in (
        *verification.missing_or_incorrect_items,
        *verification.missing_supporting_documents,
    ):
        cleaned = entry.strip()
        if cleaned and cleaned not in seen:
            seen.add(cleaned)
            must_fix_or_bring.append(cleaned)

    printable_checklist: list[str] = []
    for item in service.get("checklist", []):
        item_text = item["label"].get(language) or item["label"].get("singlish", "")
        req_tag = labels["required"] if item.get("required", True) else labels["optional"]
        printable_checklist.append(f"[ ] {item_text} ({req_tag})")

    lines: list[str] = [
        labels["heading"],
        f"{labels['service']}: {service_title}",
        f"{labels['office']}: {office_name}",
        f"{labels['status']}: {status_label}",
        "",
        f"{labels['verified']}:",
    ]
    if verified_and_ready:
        lines.extend(f"  ✓ {item}" for item in verified_and_ready)
    else:
        lines.append(f"  - {labels['none_verified']}")

    lines.append("")
    lines.append(f"{labels['fix_or_bring']}:")
    if must_fix_or_bring:
        lines.extend(f"  ! {item}" for item in must_fix_or_bring)
    else:
        lines.append(f"  - {labels['none_issues']}")

    lines.append("")
    lines.append(f"{labels['checklist']}:")
    lines.extend(f"  {row}" for row in printable_checklist)

    if verification.next_steps_summary.strip():
        lines.extend(["", verification.next_steps_summary.strip()])

    lines.extend(["", verification.disclaimer.strip()])

    return CounterReadinessSummary(
        title=f"{labels['heading']} — {service_title}",
        status_label=status_label,
        verified_and_ready=verified_and_ready,
        must_fix_or_bring=must_fix_or_bring,
        printable_checklist=printable_checklist,
        plain_text="\n".join(lines),
    )
