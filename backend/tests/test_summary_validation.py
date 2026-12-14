"""ATS does not invent (audit FE-04/BE-09): the LLM summary validator
applies the same invented-metric bar as the bullet validator.
"""

import asyncio

from app.core.llm_engine import LLMEngine


def test_validator_rejects_invented_metric():
    result = {
        "tailored_summary": "Engineer who increased sales by 40% last year.",
        "keywords_included": [],
        "tips": [],
    }
    assert (
        LLMEngine._validate_summary_result(result, "Engineer with Python experience.")
        is None
    )


def test_validator_accepts_metrics_present_in_source():
    result = {
        "tailored_summary": "Engineer who increased sales by 40% last year.",
        "keywords_included": [],
        "tips": [],
    }
    source = "Engineer. Increased sales by 40% in the previous role."
    assert LLMEngine._validate_summary_result(result, source) is not None


def test_validator_accepts_metric_free_summary_and_fills_defaults():
    out = LLMEngine._validate_summary_result(
        {"tailored_summary": "Python engineer focused on APIs."}, "Python engineer."
    )
    assert out is not None
    assert out["keywords_included"] == []
    assert out["tips"] == []


def test_invented_metric_summary_falls_back_instead_of_shipping(monkeypatch):
    async def fake_gemini(cls, prompt, api_key):
        return {
            "tailored_summary": "Engineer who grew revenue by 300%.",
            "keywords_included": [],
            "tips": [],
        }

    monkeypatch.setattr(LLMEngine, "_call_gemini", classmethod(fake_gemini))
    out = asyncio.run(
        LLMEngine.generate_tailored_summary(
            "Python engineer.",
            "We need a Python engineer.",
            ["Python"],
            provider="gemini",
            api_key="k" * 25,
        )
    )
    assert out.get("fallback") is True
    assert "300%" not in out["tailored_summary"]
