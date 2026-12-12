"""Localized engine messages — single source of truth.

The catalog lives in ``frontend/src/lib/i18n/engine_messages.json`` and is
shared verbatim with the TypeScript standalone engine, so both engines emit
identical analysis output per locale (parity is guardrail-tested). Locales
are the closed set: es, en, de, fr, it, zh (Simplified Chinese).
"""

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

LOCALES = ("es", "en", "de", "fr", "it", "zh")
DEFAULT_LOCALE = "es"

_CATALOG_PATH = (
    Path(__file__).resolve().parents[3]
    / "frontend"
    / "src"
    / "lib"
    / "i18n"
    / "engine_messages.json"
)

# Issue type -> (catalog key, params builder). The parser stores type +
# params with each formatting issue so the audit layer can re-render the
# message in the requested locale regardless of the parse-time locale.
_ISSUE_KEYS = {
    "table_detected": None,  # pdf vs docx wording differs; handled below
    "multi_column_detected": "multi_column_detected",
    "parser_error": "parser_error",
    "parser_warning": "parser_warning",
    "length_warning": "length_warning",
    "contact_missing": "contact_missing",
    "contact_warning": "contact_warning",
}


def normalize_locale(locale: str | None) -> str:
    if not locale:
        return DEFAULT_LOCALE
    loc = locale.lower().replace("_", "-")
    if loc.startswith("zh"):
        return "zh"
    return loc if loc in LOCALES else DEFAULT_LOCALE


@lru_cache(maxsize=1)
def _catalog() -> dict[str, Any]:
    return json.loads(_CATALOG_PATH.read_text(encoding="utf-8"))


def messages(locale: str | None) -> dict[str, Any]:
    return _catalog()[normalize_locale(locale)]


def render(template: str, **params: Any) -> str:
    return template.format(**params)


def localize_issue(issue: dict[str, Any], locale: str | None) -> dict[str, Any]:
    """Re-render a stored formatting issue's message in ``locale``.

    Issues keep their stored message when the type is unknown, so older or
    foreign payloads degrade gracefully.
    """
    msgs = messages(locale)["issues"]
    itype = issue.get("type")
    params = dict(issue.get("params") or {})
    if "page" in issue:
        params.setdefault("page", issue["page"])
    if itype == "table_detected":
        key = (
            "table_detected_docx"
            if issue.get("source") == "docx"
            else "table_detected_pdf"
        )
    else:
        key = _ISSUE_KEYS.get(itype or "")
    if key and key in msgs:
        try:
            return {**issue, "message": render(msgs[key], **params)}
        except (KeyError, IndexError):
            return issue
    return issue
