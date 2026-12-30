"""Localized shell messages — single source of truth.

The catalog lives in ``frontend/src/lib/i18n/engine_messages.json``.
This module serves the texts the Python shell itself renders (auto-fix
warnings, LLM prompts and fallbacks). The analysis output per locale
is produced by the Blood engine, which reads the same catalog through
its generated data (``engine/msgdata.blood``); the catalog's closed
locale set and key parity are guardrail-tested. Locales are the closed
set: es, en, de, fr, it, zh (Simplified Chinese).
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
