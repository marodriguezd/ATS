"""Repo guardrails: the mechanizable house rules, enforced as tests.

Each test pins a rule that used to live as prose in AGENTS.md. If one of
these fails, the repo has drifted from its own standard — fix the drift,
do not weaken the test without updating AGENTS.md in the same change.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

PUBLIC_FACE = ["README.md", "ABOUT.md", "AGENTS.md", "CHANGELOG.md", "LICENSE"]
INTERNAL_DIARIES = ["PROGRESS.md", "progress.md", "plan.md", "PLAN.md"]


def _frontend_version() -> str:
    return json.loads((ROOT / "frontend" / "package.json").read_text())["version"]


def _backend_version() -> str:
    main_py = (ROOT / "backend" / "app" / "main.py").read_text()
    return re.search(r'version="(\d+\.\d+\.\d+)"', main_py).group(1)


def _changelog_latest_version() -> str:
    changelog = (ROOT / "CHANGELOG.md").read_text()
    return re.search(r"^## \[(\d+\.\d+\.\d+)\]", changelog, re.M).group(1)


def test_public_face_files_exist_and_are_nonempty():
    for name in PUBLIC_FACE:
        path = ROOT / name
        assert path.is_file() and path.stat().st_size > 0, (
            f"missing public file: {name}"
        )


def test_no_internal_diaries_at_repo_root():
    for name in INTERNAL_DIARIES:
        assert not (ROOT / name).exists(), (
            f"internal diary leaked into the repo: {name}"
        )


def test_version_parity_across_backend_frontend_and_changelog():
    assert _frontend_version() == _backend_version() == _changelog_latest_version()


def test_ci_runs_the_gauntlet():
    ci = (ROOT / ".github" / "workflows" / "ci.yml").read_text()
    assert "gauntlet.sh" in ci, "CI must run the same gauntlet as local development"


def test_gauntlet_script_covers_every_stage_in_order():
    script = (ROOT / "gauntlet.sh").read_text()
    stages = [
        "ruff format --check backend",
        "ruff check backend",
        "eslint src tests",
        "tsc --noEmit",
        "pytest backend/tests",
        "vitest run",
    ]
    positions = [script.index(stage) for stage in stages]
    assert positions == sorted(positions), "gauntlet stages out of order"


def _catalog():
    from app.core.messages import _catalog as load

    return load()


def _keyset(obj, prefix=""):
    keys = set()
    for k, v in obj.items():
        if isinstance(v, dict):
            keys |= _keyset(v, f"{prefix}{k}.")
        else:
            keys.add(f"{prefix}{k}")
    return keys


def test_engine_catalog_closed_set_and_key_parity():
    catalog = _catalog()
    assert sorted(catalog) == ["de", "en", "es", "fr", "it", "zh"]
    reference = _keyset(catalog["es"])
    for locale, msgs in catalog.items():
        assert _keyset(msgs) == reference, locale
        stack = list(msgs.values())
        while stack:
            v = stack.pop()
            if isinstance(v, dict):
                stack.extend(v.values())
            else:
                assert isinstance(v, str) and v.strip(), locale


def test_engine_output_localized_per_locale():
    from app.core.messages import messages
    from app.core.scorer import ATSScorer

    parsed = {
        "raw_text": "word " * 300,
        "sections": {},
        "contact_info": {},
        "formatting_issues": [
            {"type": "contact_missing", "severity": "high", "message": "stored"}
        ],
    }
    for locale in ("es", "en", "de", "fr", "it", "zh"):
        msgs = messages(locale)
        result = ATSScorer.score_all(dict(parsed), "", locale=locale)
        assert result["methodology_note"] == msgs["methodology_note"]
        assert msgs["parse"]["email_missing"] in result["parse_details"]["penalties"]
        first = result["priority_recommendations"][0]
        assert first["category"] == msgs["recommendations"]["structure_category"]
        assert first["action"] == msgs["issues"]["contact_missing"]
        assert (
            result["format_details"]["ideal_word_count_range"]
            == msgs["format"]["ideal_range"]
        )
