"""LLM-assisted rewriting with strict factuality guardrails.

Rules enforced here and in prompts:
  - Never invent metrics, employers, dates, degrees, technologies or
    responsibilities. Missing evidence stays missing or uses an explicit
    ``[missing: ...]`` placeholder.
  - Deterministic heuristic fallback only improves grammar/verbs and
    NEVER injects percentages or fabricated outcomes.
  - ``provider`` actually selects the backend (gemini | heuristic).
    Only providers implemented here are advertised.
  - LLM JSON is schema-validated; malformed output is rejected and the
    safe fallback is used. API keys are never logged.
"""

import asyncio
import json
import logging
import os
import re
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

SUPPORTED_PROVIDERS = ("gemini", "heuristic", "local_hf")

_LANGUAGE_NAMES = {
    "es": "Spanish",
    "en": "English",
    "de": "German",
    "fr": "French",
    "it": "Italian",
    "zh": "Simplified Chinese",
}


def _language_instruction(locale: str | None) -> str:
    from app.core.messages import normalize_locale

    name = _LANGUAGE_NAMES[normalize_locale(locale)]
    return f"Write all generated text in {name}.\n"


# Default on-device/server model (<=3B, Hugging Face). Qwen3-1.7B is the
# default by user preference: newest small multilingual, ES/EN capable.
DEFAULT_LOCAL_HF_MODEL = os.getenv("LOCAL_HF_MODEL_ID", "Qwen/Qwen3-1.7B")
# Optional direct GGUF path for llama-cpp-python (Q4 recommended on CPU).
LOCAL_HF_GGUF_PATH = os.getenv("LOCAL_HF_GGUF_PATH", "")
LOCAL_HF_N_CTX = int(os.getenv("LOCAL_HF_N_CTX", "4096"))

_local_pipe = None
_local_llama = None

FACTUALITY_RULES = (
    "STRICT FACTUALITY RULES: do not invent metrics, percentages, results, "
    "technologies, responsibilities, employers, dates, degrees or contact details. "
    "Preserve every factual claim from the original. If evidence is missing, leave it "
    "missing or write an explicit placeholder like [missing metric]."
)


class LLMEngine:
    """LLM rewriting (Gemini / local HF <=3B) with a deterministic truthful fallback."""

    @classmethod
    def get_api_key(cls, provider: str = "gemini") -> str | None:
        """Environment fallback only. The API layer resolves the key saved
        in Settings (the source of truth) and passes it explicitly."""
        if provider == "gemini":
            return os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY
        return None

    @classmethod
    def _local_available(cls) -> bool:
        if _local_llama is not None or _local_pipe is not None:
            return True
        if LOCAL_HF_GGUF_PATH:
            try:
                __import__("llama_cpp")
                return True
            except ImportError:
                pass
        try:
            __import__("transformers")
            return True
        except ImportError:
            return False

    @classmethod
    def _call_local(cls, prompt: str) -> dict[str, Any] | None:
        """Run the local HF model (GGUF via llama-cpp or transformers).

        Returns a parsed JSON dict, raw text wrapped as {"text": ...}, or None
        when no runtime is installed / load fails (caller uses heuristic fallback).
        """
        global _local_pipe, _local_llama
        text: str | None = None
        try:
            if LOCAL_HF_GGUF_PATH:
                from llama_cpp import Llama  # type: ignore

                if _local_llama is None:
                    _local_llama = Llama(
                        model_path=LOCAL_HF_GGUF_PATH,
                        n_ctx=LOCAL_HF_N_CTX,
                        verbose=False,
                    )
                out = _local_llama(
                    prompt, max_tokens=512, temperature=0.2, stop=["```"]
                )
                choices = out.get("choices") or []
                if choices:
                    text = choices[0].get("text", "")
            else:
                from transformers import pipeline  # type: ignore

                if _local_pipe is None:
                    try:
                        from transformers import BitsAndBytesConfig  # type: ignore

                        quant = BitsAndBytesConfig(load_in_4bit=True)
                        _local_pipe = pipeline(
                            "text-generation",
                            model=DEFAULT_LOCAL_HF_MODEL,
                            model_kwargs={"quantization_config": quant},
                            max_new_tokens=512,
                            truncation=True,
                        )
                    except Exception:
                        _local_pipe = pipeline(
                            "text-generation",
                            model=DEFAULT_LOCAL_HF_MODEL,
                            max_new_tokens=512,
                            truncation=True,
                        )
                outs = _local_pipe(
                    prompt, max_new_tokens=512, temperature=0.2, do_sample=True
                )
                if outs:
                    gen = outs[0].get("generated_text", "")
                    text = gen.removeprefix(prompt)
        except Exception as e:  # missing dep / OOM / bad path -> explicit fallback
            logger.warning("[LLM] local_hf unavailable: %s", type(e).__name__)
            return None
        if not text:
            return None
        try:
            parsed = json.loads(text)
            return parsed if isinstance(parsed, dict) else {"text": text}
        except json.JSONDecodeError:
            m = re.search(r"\{.*\}", text, re.DOTALL)
            if not m:
                return {"text": text}
            try:
                parsed = json.loads(m.group(0))
                return parsed if isinstance(parsed, dict) else {"text": text}
            except json.JSONDecodeError:
                return {"text": text}

    # -- public ----------------------------------------------------------
    @classmethod
    async def rewrite_bullet(
        cls,
        bullet: str,
        role_context: str = "",
        target_keywords: list[str] | None = None,
        provider: str = "gemini",
        locale: str = "es",
        api_key: str | None = None,
    ) -> dict[str, Any]:
        if provider not in SUPPORTED_PROVIDERS:
            raise ValueError(
                f"Unsupported provider '{provider}'. Supported: {SUPPORTED_PROVIDERS}"
            )
        keywords_str = ", ".join(target_keywords or [])
        prompt = (
            "You are an expert resume editor. Rewrite one work bullet for clarity using a "
            "strong action verb.\n"
            + FACTUALITY_RULES
            + "\n"
            + _language_instruction(locale)
            + f"Role context: {role_context or 'Professional'}\n"
            f"Keywords to include naturally ONLY if already implied: {keywords_str}\n"
            f'Original bullet: "{bullet}"\n'
            'Return ONLY valid JSON: {"original": str, "improved_star": str, '
            '"formula_breakdown": {"action_verb": str, "accomplishment_x": str, '
            '"measurement_y": str, "method_z": str}, "why_ats_loves_it": str}'
        )
        if provider == "gemini":
            key = api_key or cls.get_api_key("gemini")
            if key:
                try:
                    result = await cls._call_gemini(prompt, key)
                    validated = cls._validate_bullet_result(result, bullet)
                    if validated is not None:
                        return validated
                except Exception as e:  # provider failure -> explicit fallback
                    logger.warning("[LLM] Gemini call failed: %s", type(e).__name__)
        elif provider == "local_hf":
            try:
                result = await asyncio.to_thread(cls._call_local, prompt)
                validated = cls._validate_bullet_result(result, bullet)
                if validated is not None:
                    validated["engine"] = "local_hf"
                    validated["model"] = DEFAULT_LOCAL_HF_MODEL
                    return validated
            except Exception as e:
                logger.warning("[LLM] local_hf call failed: %s", type(e).__name__)
        return cls._fallback_star_rewrite(bullet, target_keywords)

    @classmethod
    async def generate_tailored_summary(
        cls,
        current_summary: str,
        job_description: str,
        key_skills: list[str] | None = None,
        provider: str = "gemini",
        locale: str = "es",
        api_key: str | None = None,
    ) -> dict[str, Any]:
        if provider not in SUPPORTED_PROVIDERS:
            raise ValueError(
                f"Unsupported provider '{provider}'. Supported: {SUPPORTED_PROVIDERS}"
            )
        prompt = (
            "You are a senior recruiting advisor. Draft a 3-4 line professional summary.\n"
            + FACTUALITY_RULES
            + "\n"
            + _language_instruction(locale)
            + f"Current summary: {current_summary}\nJob description: {job_description[:4000]}\n"
            f"Key skills: {', '.join(key_skills or [])}\n"
            'Return ONLY valid JSON: {"tailored_summary": str, '
            '"keywords_included": [str], "tips": [str]}'
        )
        # Everything the model was allowed to draw from; the summary
        # validator rejects any metric that is not in here.
        source_material = "\n".join(
            [current_summary or "", job_description or "", " ".join(key_skills or [])]
        )
        if provider == "gemini":
            key = api_key or cls.get_api_key("gemini")
            if key:
                try:
                    result = await cls._call_gemini(prompt, key)
                    validated = cls._validate_summary_result(result, source_material)
                    if validated is not None:
                        return validated
                except Exception as e:
                    logger.warning("[LLM] Gemini call failed: %s", type(e).__name__)
        elif provider == "local_hf":
            try:
                result = await asyncio.to_thread(cls._call_local, prompt)
                validated = cls._validate_summary_result(result, source_material)
                if validated is not None:
                    validated["engine"] = "local_hf"
                    validated["model"] = DEFAULT_LOCAL_HF_MODEL
                    return validated
            except Exception as e:
                logger.warning("[LLM] local_hf call failed: %s", type(e).__name__)
        return {
            "tailored_summary": (current_summary or "").strip()
            or "Professional summary not provided in source.",
            "keywords_included": (key_skills or [])[:3],
            "tips": [
                "Add a Gemini API key in Settings or configure the local HF model for offer-tailored drafting."
            ],
            "fallback": True,
        }

    @classmethod
    async def generate_assistant_answer(
        cls,
        question: str,
        resume_text: str = "",
        job_text: str = "",
        audit_summary: str = "",
        provider: str = "local_hf",
        locale: str = "es",
        api_key: str | None = None,
    ) -> dict[str, Any]:
        """General resume assistant under the same factuality contract.

        Plain-text answer grounded in the CV excerpt; never invents facts.
        Falls back to a heuristic message when no provider is available.
        """
        if provider not in SUPPORTED_PROVIDERS:
            raise ValueError(
                f"Unsupported provider '{provider}'. Supported: {SUPPORTED_PROVIDERS}"
            )
        prompt = (
            "You are a helpful resume assistant inside an ATS-readability tool. "
            "Answer concisely in the user's language. "
            + _language_instruction(locale)
            + FACTUALITY_RULES
            + " Never invent employers, dates, metrics or contact "
            "details. Ground every claim in the CV excerpt below. If the answer is not "
            "supported by the CV, say so explicitly.\n\n"
            f"CV excerpt:\n{(resume_text or '')[:6000]}\n\n"
            + (f"Job offer excerpt:\n{(job_text or '')[:3000]}\n\n" if job_text else "")
            + (
                f"Audit signals:\n{(audit_summary or '')[:1500]}\n\n"
                if audit_summary
                else ""
            )
            + f"User question: {(question or '')[:2000]}\n\n"
            "Reply in plain text (no JSON), max 12 lines, with actionable advice."
        )
        text: str | None = None
        if provider == "gemini":
            key = api_key or cls.get_api_key("gemini")
            if key:
                try:
                    result = await cls._call_gemini(prompt, key)
                    if isinstance(result, dict):
                        text = str(
                            result.get("text") or result.get("tailored_summary") or ""
                        )
                except Exception as e:
                    logger.warning(
                        "[LLM] Gemini assistant failed: %s", type(e).__name__
                    )
        elif provider == "local_hf":
            try:
                result = await asyncio.to_thread(cls._call_local, prompt)
                if isinstance(result, dict):
                    text = str(
                        result.get("text") or result.get("tailored_summary") or ""
                    )
            except Exception as e:
                logger.warning("[LLM] local_hf assistant failed: %s", type(e).__name__)
        if text and text.strip():
            return {
                "answer": text.strip()[:3000],
                "engine": provider,
                "model": DEFAULT_LOCAL_HF_MODEL
                if provider == "local_hf"
                else settings.DEFAULT_MODEL,
                "fallback": False,
            }
        return {
            "answer": (
                "Local assistant unavailable (no local runtime loaded and no Gemini key). "
                "Install a local runtime (llama-cpp-python with a Qwen3-1.7B Q4 GGUF, or transformers) "
                "or add a Gemini API key. No content was invented."
            ),
            "engine": "heuristic",
            "fallback": True,
        }

    # -- provider ---------------------------------------------------------
    @classmethod
    async def _call_gemini(cls, prompt: str, api_key: str) -> dict[str, Any] | None:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            "gemini-2.5-flash:generateContent"
        )
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        }
        # key via header to avoid leaking in URL logs
        headers = {"x-goog-api-key": api_key}
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, json=payload, headers=headers)
            if resp.status_code != 200:
                logger.warning("[LLM] Gemini status %s", resp.status_code)
                return None
            data = resp.json()
            try:
                content = data["candidates"][0]["content"]["parts"][0]["text"]
            except (KeyError, IndexError, TypeError):
                return None
            try:
                parsed = json.loads(content)
            except json.JSONDecodeError:
                # try to salvage first JSON object
                m = re.search(r"\{.*\}", content, re.DOTALL)
                if not m:
                    return None
                try:
                    parsed = json.loads(m.group(0))
                except json.JSONDecodeError:
                    return None
            return parsed if isinstance(parsed, dict) else None

    # -- validation --------------------------------------------------------
    _METRIC_RE = re.compile(r"\d+\s*%|\b\d+x\b|[\$€£¥]\s*\d+", re.IGNORECASE)

    @classmethod
    def _hallucinated_metric(cls, original: str, candidate: str) -> bool:
        """True if candidate introduces a metric absent from the original."""
        if not cls._METRIC_RE.search(candidate or ""):
            return False
        orig_metrics = set(cls._METRIC_RE.findall(original or ""))
        cand_metrics = set(cls._METRIC_RE.findall(candidate or ""))
        return not cand_metrics.issubset(orig_metrics)

    @classmethod
    def _validate_bullet_result(
        cls, result: Any, original: str
    ) -> dict[str, Any] | None:
        if not isinstance(result, dict):
            return None
        for field in ("original", "improved_star", "formula_breakdown"):
            if field not in result:
                return None
        improved = str(result.get("improved_star", ""))
        if cls._hallucinated_metric(original, improved):
            logger.warning("[LLM] Rejected rewrite with unsupported metric")
            return None
        result["original"] = original
        return result

    @classmethod
    def _validate_summary_result(
        cls, result: Any, original: str = ""
    ) -> dict[str, Any] | None:
        if not isinstance(result, dict) or "tailored_summary" not in result:
            return None
        # Same factuality bar as bullets (audit BE-09): a metric that is
        # not in the source material is invented, and invented is rejected.
        if cls._hallucinated_metric(original, str(result.get("tailored_summary", ""))):
            logger.warning("[LLM] Rejected summary with unsupported metric")
            return None
        if "keywords_included" not in result:
            result["keywords_included"] = []
        if "tips" not in result:
            result["tips"] = []
        return result

    # -- deterministic truthful fallback ------------------------------------
    @classmethod
    def _fallback_star_rewrite(
        cls, bullet: str, target_keywords: list[str] | None = None
    ) -> dict[str, Any]:
        cleaned = (bullet or "").strip().rstrip(".")
        kw_phrase = ""
        if target_keywords:
            # only reuse the keyword if already present (no invention)
            for kw in target_keywords:
                if kw.lower() in cleaned.lower():
                    kw_phrase = f" using {kw}"
                    break
        improved = f"{cleaned}{kw_phrase}."
        if not re.match(
            r"^(Led|Built|Designed|Implemented|Developed|Optimized|Automated|Lideré|Diseñé|Desarrollé|Implementé|Automaticé|Optimizé|Gestioné|Coordiné)\b",
            improved,
        ):
            improved = (
                f"Delivered {improved[:1].lower() + improved[1:]}"
                if improved
                else "No source bullet provided."
            )
        return {
            "original": bullet,
            "improved_star": improved,
            "formula_breakdown": {
                "action_verb": improved.split()[0] if improved else "",
                "accomplishment_x": cleaned,
                "measurement_y": "[missing metric — add one only if you can verify it]",
                "method_z": kw_phrase.strip() or "as described in the original",
            },
            "why_ats_loves_it": "Clearer verb and structure; no facts or metrics added.",
            "fallback": True,
        }
