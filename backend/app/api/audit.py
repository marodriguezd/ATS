import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.settings import effective_gemini_key, effective_provider
from app.config import settings
from app.core import engine_client
from app.core.auto_fixer import ATSAutoFixer
from app.core.engine_client import EngineUnavailableError
from app.core.exporter import ATSExporter
from app.core.llm_engine import LLMEngine
from app.db.models import Analysis, JobDescription, Resume
from app.db.session import get_db

router = APIRouter(prefix="/audit", tags=["Audit"])


class AutoFixRequest(BaseModel):
    resume_id: int
    job_text: str | None = Field(default="", max_length=20000)
    # Legacy default: auto-fix warnings were English-only before i18n;
    # the UI sends its locale explicitly.
    locale: str | None = Field(default="en", max_length=10)


class AuditRequest(BaseModel):
    resume_id: int
    job_id: int | None = None
    job_text: str | None = Field(default=None, max_length=20000)
    locale: str | None = Field(default="es", max_length=10)


class BulletRewriteRequest(BaseModel):
    bullet: str = Field(min_length=1, max_length=2000)
    role_context: str | None = Field(default="Experiencia laboral", max_length=500)
    target_keywords: list[str] | None = Field(default_factory=list, max_length=20)
    provider: str | None = None
    locale: str | None = Field(default="es", max_length=10)


class SummaryOptimizeRequest(BaseModel):
    current_summary: str = Field(min_length=1, max_length=5000)
    job_text: str = Field(min_length=1, max_length=20000)
    key_skills: list[str] | None = Field(default_factory=list, max_length=30)
    provider: str | None = None
    locale: str | None = Field(default="es", max_length=10)


class AssistantRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    resume_text: str | None = Field(default="", max_length=8000)
    job_text: str | None = Field(default="", max_length=20000)
    audit_summary: str | None = Field(default="", max_length=3000)
    provider: str | None = None
    locale: str | None = Field(default="es", max_length=10)


def _load_parsed(resume) -> dict:
    try:
        return (
            json.loads(resume.parsed_json)
            if resume.parsed_json
            else {
                "raw_text": resume.raw_text,
                "formatting_issues": [],
                "sections": {},
                "contact_info": {},
            }
        )
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500, detail="Stored parse data is corrupt"
        ) from None


@router.post("/run")
def run_audit(payload: AuditRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == payload.resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="CV no encontrado")

    job_text = (payload.job_text or "")[: settings.MAX_JOB_TEXT_CHARS]
    job_id = payload.job_id
    if job_id and not job_text:
        job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
        if job:
            job_text = job.raw_text

    resume_parsed = _load_parsed(resume)

    try:
        score_result = engine_client.score(
            resume_parsed, job_text, locale=payload.locale or "es"
        )
    except EngineUnavailableError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e

    db_analysis = Analysis(
        resume_id=resume.id,
        job_id=job_id,
        overall_score=score_result["overall_score"],
        parseability_score=score_result["breakdown"]["parseability"],
        keyword_match_score=score_result["breakdown"]["keyword_match"],
        impact_score=score_result["breakdown"]["impact"],
        format_score=score_result["breakdown"]["format"],
        raw_ats_view=resume_parsed.get("raw_ats_view", resume.raw_text),
        analysis_details_json=json.dumps(score_result),
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)

    return {
        "analysis_id": db_analysis.id,
        "resume_id": resume.id,
        "job_id": job_id,
        "result": score_result,
        "raw_ats_view": resume_parsed.get("raw_ats_view", resume.raw_text),
    }


@router.post("/rewrite-bullet")
async def rewrite_bullet(payload: BulletRewriteRequest, db: Session = Depends(get_db)):
    try:
        result = await LLMEngine.rewrite_bullet(
            bullet=payload.bullet,
            role_context=payload.role_context,
            target_keywords=payload.target_keywords,
            provider=effective_provider(db, payload.provider, "gemini"),
            locale=payload.locale or "es",
            api_key=effective_gemini_key(db),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return result


@router.post("/optimize-summary")
async def optimize_summary(
    payload: SummaryOptimizeRequest, db: Session = Depends(get_db)
):
    try:
        result = await LLMEngine.generate_tailored_summary(
            current_summary=payload.current_summary,
            job_description=payload.job_text,
            key_skills=payload.key_skills,
            provider=effective_provider(db, payload.provider, "gemini"),
            locale=payload.locale or "es",
            api_key=effective_gemini_key(db),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return result


@router.post("/assistant")
async def assistant(payload: AssistantRequest, db: Session = Depends(get_db)):
    try:
        result = await LLMEngine.generate_assistant_answer(
            question=payload.question,
            resume_text=payload.resume_text or "",
            job_text=payload.job_text or "",
            audit_summary=payload.audit_summary or "",
            provider=effective_provider(db, payload.provider, "local_hf"),
            locale=payload.locale or "es",
            api_key=effective_gemini_key(db),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return result


@router.get("/analyses")
def list_analyses(db: Session = Depends(get_db)):
    rows = (
        db.query(Analysis, Resume.title)
        .outerjoin(Resume, Resume.id == Analysis.resume_id)
        .order_by(Analysis.created_at.desc(), Analysis.id.desc())
        .limit(200)
        .all()
    )
    return [
        {
            "id": a.id,
            "resume_id": a.resume_id,
            "resume_title": title or "",
            "job_id": a.job_id,
            "overall_score": a.overall_score,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a, title in rows
    ]


@router.delete("/analyses/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Análisis no encontrado")
    db.delete(row)
    db.commit()
    return {"status": "deleted", "id": analysis_id}


@router.post("/auto-fix")
async def auto_fix_resume(payload: AutoFixRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == payload.resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="CV no encontrado")

    parsed = _load_parsed(resume)

    try:
        fix_result = await ATSAutoFixer.auto_fix_resume(
            parsed,
            (payload.job_text or "")[: settings.MAX_JOB_TEXT_CHARS],
            locale=payload.locale or "en",
        )
    except EngineUnavailableError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    clean_data = fix_result["ats_clean_data"]
    perfected_score = fix_result["perfected_score"]

    clean_raw_text = ATSExporter.export_text(clean_data)

    new_resume = Resume(
        title=f"{clean_data['full_name']} (ATS-friendly format)",
        file_type="json",
        raw_text=clean_raw_text,
        parsed_json=json.dumps(clean_data),
    )
    db.add(new_resume)
    db.commit()
    db.refresh(new_resume)

    new_analysis = Analysis(
        resume_id=new_resume.id,
        overall_score=perfected_score["overall_score"],
        parseability_score=perfected_score["breakdown"]["parseability"],
        keyword_match_score=perfected_score["breakdown"]["keyword_match"],
        impact_score=perfected_score["breakdown"]["impact"],
        format_score=perfected_score["breakdown"]["format"],
        raw_ats_view=clean_raw_text,
        analysis_details_json=json.dumps(perfected_score),
    )
    db.add(new_analysis)
    db.commit()

    return {
        "original_resume_id": resume.id,
        "new_resume_id": new_resume.id,
        "new_title": new_resume.title,
        "perfected_score": perfected_score,
        "clean_data": clean_data,
        "raw_ats_view": clean_raw_text,
    }
