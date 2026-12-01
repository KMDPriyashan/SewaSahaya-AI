"""Pydantic schemas for SewaSahaya AI backend."""

from typing import Literal

from pydantic import BaseModel, Field

LanguageCode = Literal["sinhala", "tamil", "singlish"]
OverallStatus = Literal["ready", "needs_attention", "unreadable"]


class ChecklistItem(BaseModel):
    """Single document or requirement item in a service checklist."""

    id: str
    required: bool
    label: dict[str, str]


class VisitPrepInfo(BaseModel):
    """Indicative visit-prep metadata (hours, fees, counter tips) for a service."""

    typical_hours: dict[str, str] = Field(default_factory=dict)
    fee_note: dict[str, str] = Field(default_factory=dict)
    what_to_expect: dict[str, list[str]] = Field(default_factory=dict)
    disclaimer: dict[str, str] = Field(default_factory=dict)


class GovernmentService(BaseModel):
    """Structured definition of a Sri Lankan government service."""

    id: str
    category: str
    title: dict[str, str]
    summary: dict[str, str]
    office: dict[str, str]
    checklist: list[ChecklistItem]
    steps: dict[str, list[str]] = Field(default_factory=dict)
    next_steps: dict[str, str]
    visit_prep: VisitPrepInfo = Field(default_factory=VisitPrepInfo)
    verification_hints: list[str] = Field(default_factory=list)


class ServicesListResponse(BaseModel):
    """Response payload for GET /api/services."""

    services: list[GovernmentService]


class CounterReadinessSummary(BaseModel):
    """Copyable / printable counter readiness summary in the selected language."""

    title: str
    status_label: str
    verified_and_ready: list[str] = Field(default_factory=list)
    must_fix_or_bring: list[str] = Field(default_factory=list)
    printable_checklist: list[str] = Field(default_factory=list)
    plain_text: str


class GeminiVerificationOutput(BaseModel):
    """Structured schema enforced on Gemini 2.5 Flash responses."""

    overall_status: OverallStatus = Field(
        description=(
            "Overall pre-check status: 'ready' if the uploaded form/document appears "
            "complete and legible, 'needs_attention' if fields/signatures/stamps are "
            "missing or unclear, or 'unreadable' if the image is too blurry, dark, "
            "cropped, or unrelated."
        )
    )
    confidence_note: str = Field(
        description=(
            "Short note on image clarity and verification scope in the user's "
            "selected language."
        )
    )
    verified_items: list[str] = Field(
        default_factory=list,
        description=(
            "List of fields, sections, or document elements that appear properly "
            "filled or present, written in the user's selected language without "
            "repeating sensitive personal ID numbers."
        ),
    )
    missing_or_incorrect_items: list[str] = Field(
        default_factory=list,
        description=(
            "List of missing fields, missing signatures/dates/stamps, or apparent "
            "mismatches found in the uploaded image, in the user's selected language."
        ),
    )
    missing_supporting_documents: list[str] = Field(
        default_factory=list,
        description=(
            "List of additional supporting documents from the service checklist "
            "that the citizen should remember to bring alongside this form/document, "
            "in the user's selected language."
        ),
    )
    next_steps_summary: str = Field(
        description=(
            "Clear, polite, easy-to-follow guidance written in the user's selected "
            "language (sinhala, tamil, or singlish)."
        )
    )
    disclaimer: str = Field(
        description=(
            "Brief Responsible AI notice stating this is an AI pre-check assistant "
            "and final approval rests with the relevant government officer."
        )
    )


class VerifyFormResponse(GeminiVerificationOutput):
    """API response returned by POST /api/verify-form."""

    service_id: str
    language: LanguageCode
    counter_readiness_summary: CounterReadinessSummary
