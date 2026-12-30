"""Client for the Blood scoring engine (the app's calculation core).

All calculation — section/contact extraction from plain text and the
complete audit scoring — lives in the Blood engine under ``engine/``
(see ``engine/BUILDING.md``). This module is the shell's only bridge
to it: one JSON request on stdin, one JSON response on stdout, one
``ats-engine --serve`` process per call. There is deliberately no
Python fallback: if the engine is unavailable the API answers 503
instead of silently scoring with different code.

The binary is ``engine/ats-engine`` at the repo root (built by the
Gauntlet's phase 0); ``ATS_ENGINE_BIN`` overrides the path.
"""

import json
import os
import subprocess
from pathlib import Path
from typing import Any

_TIMEOUT_SECONDS = 30


class EngineUnavailableError(RuntimeError):
    """The Blood engine binary is missing or failed a request."""


def _binary_path() -> Path:
    override = os.environ.get("ATS_ENGINE_BIN")
    if override:
        return Path(override)
    repo_root = Path(__file__).resolve().parents[3]
    return repo_root / "engine" / "ats-engine"


def _serve(request: dict[str, Any]) -> dict[str, Any]:
    binary = _binary_path()
    if not binary.is_file():
        raise EngineUnavailableError(
            f"Scoring engine binary not found: {binary}. "
            "Build it with ./gauntlet.sh (phase 0 builds the Blood "
            "engine) or point ATS_ENGINE_BIN at an ats-engine binary."
        )
    try:
        proc = subprocess.run(
            [str(binary), "--serve"],
            input=json.dumps(request, ensure_ascii=False),
            capture_output=True,
            text=True,
            timeout=_TIMEOUT_SECONDS,
        )
    except (OSError, subprocess.TimeoutExpired) as e:
        raise EngineUnavailableError(
            f"Scoring engine could not be executed ({binary}): {e}"
        ) from e
    if proc.returncode != 0:
        raise EngineUnavailableError(
            f"Scoring engine rejected the request: {proc.stderr.strip()}"
        )
    try:
        return json.loads(proc.stdout)
    except json.JSONDecodeError as e:
        raise EngineUnavailableError(
            f"Scoring engine returned invalid JSON: {e}"
        ) from e


def parse(text: str) -> dict[str, Any]:
    """Extract sections and contact info from plain text.

    Returns ``{"sections": {...}, "contact_info": {...}}`` — the same
    shape the parsers have always produced.
    """
    return _serve({"op": "parse", "text": text})


def score(
    parsed: dict[str, Any], job_text: str = "", locale: str = "es"
) -> dict[str, Any]:
    """Score a parsed resume dict against a job text.

    The parsed dict is passed to the engine as stored (sections are
    taken as supplied, never re-derived); the result is the full
    scoring dict — the twelve keys the API has always returned.
    """
    request = {"op": "score", **parsed, "job_text": job_text, "locale": locale}
    return _serve(request)
