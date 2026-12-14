import os
from pathlib import Path

from dotenv import load_dotenv

# The documented backend/.env is loaded for real. Real environment
# variables win (override=False): the file is the fallback, not the master.
load_dotenv(Path(__file__).resolve().parent.parent / ".env", override=False)


def _csv_env(name: str, default: str) -> list[str]:
    raw = os.getenv(name, default)
    return [o.strip() for o in raw.split(",") if o.strip()]


class Settings:
    PROJECT_NAME: str = "ATS Resume Suite"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ats_suite.db")
    GEMINI_API_KEY: str | None = os.getenv("GEMINI_API_KEY", None)
    DEFAULT_LLM_PROVIDER: str = os.getenv("DEFAULT_LLM_PROVIDER", "gemini")
    DEFAULT_MODEL: str = os.getenv("DEFAULT_MODEL", "gemini-2.5-flash")
    # Local Hugging Face model (<=3B). Default honors the user's pick: Qwen3-1.7B.
    LOCAL_HF_MODEL_ID: str = os.getenv("LOCAL_HF_MODEL_ID", "Qwen/Qwen3-1.7B")
    LOCAL_HF_GGUF_PATH: str = os.getenv("LOCAL_HF_GGUF_PATH", "")
    LOCAL_HF_N_CTX: int = int(os.getenv("LOCAL_HF_N_CTX", "4096"))
    # Explicit CORS configuration (no wildcard + credentials combo).
    CORS_ORIGINS: list[str] = _csv_env(
        "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    )
    CORS_ORIGINS_PROD: list[str] = _csv_env("CORS_ORIGINS_PROD", "")
    MAX_UPLOAD_BYTES: int = int(os.getenv("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024)))
    MAX_JOB_TEXT_CHARS: int = int(os.getenv("MAX_JOB_TEXT_CHARS", "20000"))


settings = Settings()
