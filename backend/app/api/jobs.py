import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core import engine_client
from app.core.engine_client import EngineUnavailableError
from app.db.models import Analysis, JobDescription
from app.db.session import get_db

router = APIRouter(prefix="/jobs", tags=["Jobs"])


class JobCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    company: str | None = Field(default=None, max_length=200)
    raw_text: str = Field(min_length=1, max_length=20000)


@router.post("/")
def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    # Extract keywords via the engine's public scoring path
    try:
        score_probe = engine_client.score(
            {
                "raw_text": "",
                "sections": {},
                "contact_info": {},
                "formatting_issues": [],
            },
            payload.raw_text,
        )
    except EngineUnavailableError as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    kw_details = score_probe.get("keyword_details", {})

    db_job = JobDescription(
        title=payload.title,
        company=payload.company,
        raw_text=payload.raw_text,
        keywords_json=json.dumps(kw_details),
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return {
        "id": db_job.id,
        "title": db_job.title,
        "company": db_job.company,
        "keywords": kw_details,
    }


@router.get("/")
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(JobDescription).order_by(JobDescription.created_at.desc()).all()
    return [
        {
            "id": j.id,
            "title": j.title,
            "company": j.company,
            "created_at": j.created_at.isoformat(),
        }
        for j in jobs
    ]


@router.get("/{job_id}")
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Oferta no encontrada")
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "raw_text": job.raw_text,
        "keywords": json.loads(job.keywords_json) if job.keywords_json else None,
    }


@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Oferta no encontrada")
    # Analyses keep their scores; they just lose the job link.
    db.query(Analysis).filter(Analysis.job_id == job_id).update({"job_id": None})
    db.delete(job)
    db.commit()
    return {"status": "deleted", "id": job_id}
