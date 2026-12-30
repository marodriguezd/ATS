"""Engine parity: the Blood engine vs the frozen golden corpus.

The corpus in ``engine/golden/`` was generated once from the Python
engine before it retired (see ``engine/golden/README.md``) and is the
permanent certification of the calculation. This test replays its
561 service-mode requests — parse ops and full scoring over
synthetic parse dicts, across the six locales — through the real
``engine_client`` and requires dict equality with the frozen
responses.

The engine binary must exist: the Gauntlet builds it in phase 0.
If it is missing this test FAILS with instructions — parity is
never skipped silently.
"""

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest

from app.core import engine_client
from app.core.engine_client import EngineUnavailableError

ROOT = Path(__file__).resolve().parents[2]
GOLDEN = ROOT / "engine" / "golden"


def _load_matrix():
    requests = json.loads((GOLDEN / "serve_matrix.json").read_text(encoding="utf-8"))
    expected_lines = (GOLDEN / "expected_serve.txt").read_text(encoding="utf-8")
    expected = [json.loads(line) for line in expected_lines.splitlines() if line]
    assert len(requests) == len(expected), "golden corpus is misaligned"
    return requests, expected


def _run(request):
    if request["op"] == "parse":
        return engine_client.parse(request["text"])
    parsed = {k: v for k, v in request.items() if k not in ("op", "job_text", "locale")}
    return engine_client.score(
        parsed, request.get("job_text", ""), request.get("locale", "es")
    )


def test_engine_matches_golden_corpus():
    requests, expected = _load_matrix()
    try:
        results = [_run(request) for request in requests]
    except EngineUnavailableError as e:
        pytest.fail(
            f"{e} — the Gauntlet builds the engine in phase 0; "
            "when running pytest by hand, build it first: "
            "(cd engine/cli && blood build -o ../ats-engine)"
        )
    for i, (result, want) in enumerate(zip(results, expected, strict=True)):
        assert result == want, (
            f"golden mismatch at request {i} (op={requests[i].get('op')})"
        )
