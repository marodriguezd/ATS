"""Settings is the source of truth for the LLM engine (audit BE-01/X-12).

These tests pin the flow that used to be broken end to end: a key saved
through POST /settings must be the key the engine is called with, the
saved default provider must govern requests that do not name one, and
invalid settings must be rejected instead of silently dropped.
"""

from app.core.llm_engine import LLMEngine

VALID_KEY = "AIzaSy-stored-in-settings-key"


def test_settings_roundtrip_and_flags(client):
    r = client.post("/api/settings/", json={"gemini_api_key": VALID_KEY})
    assert r.status_code == 200
    got = client.get("/api/settings/")
    assert got.status_code == 200
    body = got.json()
    assert body["gemini_api_key_configured"] is True
    # The key material itself is never returned.
    assert VALID_KEY not in got.text


def test_openai_key_is_rejected_not_saved(client):
    r = client.post("/api/settings/", json={"openai_api_key": "sk-whatever-123"})
    assert r.status_code == 400


def test_unsupported_provider_is_rejected(client):
    r = client.post("/api/settings/", json={"default_provider": "openai"})
    assert r.status_code == 422


def test_too_short_key_is_rejected(client):
    r = client.post("/api/settings/", json={"gemini_api_key": "short"})
    assert r.status_code == 400


def test_saved_key_reaches_the_engine(client, monkeypatch):
    captured = {}

    async def fake_call_gemini(cls, prompt, api_key):
        captured["api_key"] = api_key
        return {
            "original": "Did things.",
            "improved_star": "Built things with Python.",
            "formula_breakdown": {
                "action_verb": "Built",
                "accomplishment_x": "things",
                "measurement_y": "[missing metric]",
                "method_z": "with Python",
            },
            "why_ats_loves_it": "clear",
        }

    monkeypatch.setattr(LLMEngine, "_call_gemini", classmethod(fake_call_gemini))
    client.post("/api/settings/", json={"gemini_api_key": VALID_KEY})
    r = client.post(
        "/api/audit/rewrite-bullet",
        json={"bullet": "Did things.", "provider": "gemini"},
    )
    assert r.status_code == 200
    assert captured["api_key"] == VALID_KEY
    assert r.json()["improved_star"] == "Built things with Python."


def test_saved_default_provider_governs_unprovidered_requests(client, monkeypatch):
    seen = {}

    def fake_call_local(cls, prompt):
        seen["called"] = True
        return None  # no local runtime -> deterministic fallback

    monkeypatch.setattr(LLMEngine, "_call_local", classmethod(fake_call_local))
    client.post("/api/settings/", json={"default_provider": "local_hf"})
    r = client.post("/api/audit/rewrite-bullet", json={"bullet": "Did things."})
    assert r.status_code == 200
    assert seen.get("called") is True
