import os

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator
from sqlalchemy.orm import Session

from app.config import settings
from app.db.models import Analysis, AppSetting, JobDescription, Resume
from app.db.session import get_db

router = APIRouter(prefix="/settings", tags=["Settings"])

ALLOWED_PROVIDERS = ("gemini", "heuristic", "local_hf")


def read_setting(db: Session, key: str) -> str | None:
    rec = db.query(AppSetting).filter(AppSetting.key == key).first()
    value = (rec.value or "").strip() if rec else ""
    return value or None


def effective_gemini_key(db: Session) -> str | None:
    """Settings is the source of truth; the environment is the fallback."""
    return read_setting(db, "gemini_api_key") or settings.GEMINI_API_KEY


def effective_provider(db: Session, requested: str | None, fallback: str) -> str:
    """An explicit request wins; otherwise the saved default provider."""
    if requested:
        return requested
    saved = read_setting(db, "default_provider")
    return saved if saved in ALLOWED_PROVIDERS else fallback


class SettingsUpdate(BaseModel):
    gemini_api_key: str | None = None
    openai_api_key: str | None = None
    default_provider: str | None = "gemini"

    @field_validator("default_provider")
    @classmethod
    def check_provider(cls, v):
        if v is not None and v not in ALLOWED_PROVIDERS:
            raise ValueError(f"Unsupported provider. Allowed: {ALLOWED_PROVIDERS}")
        return v


@router.get("/")
def get_settings(db: Session = Depends(get_db)):
    gemini_key_db = (
        db.query(AppSetting).filter(AppSetting.key == "gemini_api_key").first()
    )
    provider_db = (
        db.query(AppSetting).filter(AppSetting.key == "default_provider").first()
    )

    gemini_key = (
        gemini_key_db.value if gemini_key_db else (os.getenv("GEMINI_API_KEY") or "")
    )
    provider = provider_db.value if provider_db else settings.DEFAULT_LLM_PROVIDER

    # Never return full or partial secrets: only configured flags.
    try:
        from app.core.llm_engine import LLMEngine as _LLMEngine

        local_supported = _LLMEngine._local_available()
    except Exception:
        local_supported = False
    return {
        "gemini_api_key_configured": bool(gemini_key),
        "openai_api_key_configured": False,
        "default_provider": provider,
        "local_hf_supported": local_supported,
        "local_hf_model": settings.LOCAL_HF_MODEL_ID,
        "security_note": (
            "Settings saved here are the source of truth for the LLM engine; "
            "the GEMINI_API_KEY environment variable is only a fallback. "
            "Keys are stored server-side and never returned by the API."
        ),
    }


@router.post("/")
def update_settings(payload: SettingsUpdate, db: Session = Depends(get_db)):
    if payload.gemini_api_key is not None:
        if payload.gemini_api_key and len(payload.gemini_api_key) < 8:
            raise HTTPException(status_code=400, detail="API key looks too short.")
        rec = db.query(AppSetting).filter(AppSetting.key == "gemini_api_key").first()
        if not rec:
            rec = AppSetting(key="gemini_api_key", value=payload.gemini_api_key)
            db.add(rec)
        else:
            rec.value = payload.gemini_api_key

    # OpenAI provider is not implemented: reject to avoid false advertising.
    if payload.openai_api_key is not None:
        raise HTTPException(
            status_code=400, detail="OpenAI provider is not supported by this build."
        )

    if payload.default_provider is not None:
        rec = db.query(AppSetting).filter(AppSetting.key == "default_provider").first()
        if not rec:
            rec = AppSetting(key="default_provider", value=payload.default_provider)
            db.add(rec)
        else:
            rec.value = payload.default_provider

    db.commit()
    return {"status": "success"}


@router.delete("/data")
def wipe_data(db: Session = Depends(get_db)):
    """Total deletion of user content: analyses, resumes and job offers.

    App settings (provider, stored key) are configuration, not content,
    and are kept; saving an empty key clears it.
    """
    counts = {
        "analyses": db.query(Analysis).count(),
        "resumes": db.query(Resume).count(),
        "jobs": db.query(JobDescription).count(),
    }
    db.query(Analysis).delete()
    db.query(Resume).delete()
    db.query(JobDescription).delete()
    db.commit()
    return {"status": "wiped", **counts}
