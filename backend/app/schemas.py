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


class GuidedFormFieldOption(BaseModel):
    """Option for a select-type guided form field."""

    value: str
    label: dict[str, str]


class GuidedFormField(BaseModel):
    """Structured field definition inside a guided Sri Lankan application form."""

    id: str
    type: Literal["text", "date", "tel", "textarea", "select"] = "text"
    required: bool = True
    rule: str = "non_empty"
    label: dict[str, str]
    placeholder: dict[str, str] = Field(default_factory=dict)
    hint: dict[str, str] = Field(default_factory=dict)
    options: list[GuidedFormFieldOption] = Field(default_factory=list)


class GuidedFormDefinition(BaseModel):
    """Application form directory entry for Guided Forms."""

    id: str
    category: str
    category_label: dict[str, str]
    title: dict[str, str]
    description: dict[str, str]
    office: dict[str, str]
    keywords: list[str] = Field(default_factory=list)
    fields: list[GuidedFormField]


class GuidedFormsListResponse(BaseModel):
    """Response payload for GET /api/guided-forms."""

    guided_forms: list[GuidedFormDefinition]


class ValidateFieldRequest(BaseModel):
    """Request payload for POST /api/validate-field (ephemeral, never logged)."""

    form_id: str
    field_id: str
    value: str = ""
    language: LanguageCode = "singlish"
    context_fields: dict[str, str] = Field(default_factory=dict)


class ValidateFieldResponse(BaseModel):
    """Field-level validation feedback returned by POST /api/validate-field."""

    form_id: str
    field_id: str
    valid: bool
    status: Literal["valid", "warning", "error"]
    message: str
    suggestion: str = ""
    source: Literal["rules", "gemini"] = "rules"


class FieldAssistRequest(BaseModel):
    """Request payload for POST /api/field-assist (ephemeral, never logged)."""

    service_title: str = ""
    field_id: str
    field_label: str = ""
    field_rule: str = "non_empty"
    expected_format: str = ""
    current_value: str = ""
    language: LanguageCode = "singlish"


class GeminiFieldAssistOutput(BaseModel):
    """Structured schema enforced on Gemini 2.5 Flash field assistance."""

    is_valid_fit: bool = Field(
        description=(
            "True if current_value fits the field's purpose and expected format "
            "reasonably well; False if mismatched, incomplete, uses initials when "
            "full name is required, or has formatting errors."
        )
    )
    issue_reason: str = Field(
        description=(
            "Concise explanation in the requested language of why the input fits "
            "or why it needs adjustment."
        )
    )
    suggested_correction_hint: str = Field(
        description=(
            "Clear guidance on what the right answer/format should look like "
            "without fabricating personal data."
        )
    )
    sample_pattern: str = Field(
        description=(
            "A short safe non-PII example pattern showing the expected style "
            "(e.g., 'Nimal Bandara Rathnayake' or '1998-08-25')."
        )
    )


class FieldAssistResponse(GeminiFieldAssistOutput):
    """Response payload for POST /api/field-assist."""

    field_id: str
    source: Literal["heuristic", "gemini"] = "heuristic"


class ClarifyIntentRequest(BaseModel):
    """Natural-language service clarification request."""

    query: str = Field(min_length=1, max_length=500)
    language: LanguageCode = "singlish"


class ClarifyIntentResponse(BaseModel):
    """Rule-based or AI-assisted service suggestion."""

    suggested_service_id: str = ""
    clarification_message: str = ""
    matched_by: Literal["rules", "gemini", "none"] = "rules"
