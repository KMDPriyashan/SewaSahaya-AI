"""Loader and lookup helpers for Sri Lankan government service checklists."""

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.schemas import GovernmentService

BASE_DIR = Path(__file__).resolve().parent
SERVICES_FILE = BASE_DIR / "data" / "services.json"


@lru_cache(maxsize=1)
def _load_raw_services() -> list[dict[str, Any]]:
    """Read and validate services.json once into memory."""
    if not SERVICES_FILE.exists():
        raise HTTPException(
            status_code=500,
            detail="Service catalog file (services.json) is missing.",
        )

    try:
        with SERVICES_FILE.open("r", encoding="utf-8") as f:
            payload = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to load government service catalog.",
        ) from exc

    raw_services = payload.get("services")
    if not isinstance(raw_services, list):
        raise HTTPException(
            status_code=500,
            detail="Invalid format in services.json: 'services' list expected.",
        )

    return [GovernmentService.model_validate(item).model_dump() for item in raw_services]


def get_all_services() -> list[dict[str, Any]]:
    """Return all configured Sri Lankan government services."""
    return _load_raw_services()


def get_service_by_id(service_id: str) -> dict[str, Any]:
    """Return a single service definition or raise HTTP 404."""
    for service in _load_raw_services():
        if service["id"] == service_id:
            return service
    raise HTTPException(
        status_code=404,
        detail=f"Unknown service_id '{service_id}'. Call GET /api/services for valid IDs.",
    )
