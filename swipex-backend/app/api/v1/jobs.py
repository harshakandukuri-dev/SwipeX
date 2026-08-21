from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.job import Job, CompetitionLevel
from app.models.company import Company
from app.schemas.job import JobCreate, JobUpdate, JobOut, JobRecommendation
from app.api.v1.deps import require_role, get_current_user
from app.services.recommendation_service import get_recommendations, get_similar_jobs

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _recompute_competition(job: Job) -> None:
    if job.applicant_count >= 20:
        job.competition_level = CompetitionLevel.HIGH
    elif job.applicant_count >= 8:
        job.competition_level = CompetitionLevel.MEDIUM
    else:
        job.competition_level = CompetitionLevel.LOW


@router.get("", response_model=list[JobOut])
def list_jobs(
    search: str | None = None,
    location: str | None = None,
    job_type: str | None = None,
    experience_level: str | None = None,
    is_remote: bool | None = None,
    startups_only: bool = False,
    low_competition_only: bool = False,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    q = db.query(Job).filter(Job.is_active.is_(True))
    if search:
        q = q.filter(Job.title.ilike(f"%{search}%"))
    if location:
        q = q.filter(Job.location.ilike(f"%{location}%"))
    if job_type:
        q = q.filter(Job.job_type == job_type)
    if experience_level:
        q = q.filter(Job.experience_level == experience_level)
    if is_remote is not None:
        q = q.filter(Job.is_remote == is_remote)
    if startups_only:
        q = q.join(Company).filter(Company.is_startup.is_(True))
    if low_competition_only:
        q = q.filter(Job.competition_level == CompetitionLevel.LOW)
    return q.order_by(Job.posted_at.desc()).all()


@router.get("/recommendations", response_model=list[JobRecommendation])
def recommended_jobs(
    limit: int = Query(20, le=50),
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    """AI-style dynamic feed: ranked by what this user has liked before."""
    return get_recommendations(db, user.id, limit)


@router.get("/{job_id}/similar", response_model=list[JobRecommendation])
def similar_jobs(
    job_id: int,
    limit: int = Query(6, le=20),
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    """Instant 'because you liked this' feed — call right after a RIGHT
    swipe or Apply so the recommendation effect is immediate, not just
    reflected on the next feed refresh."""
    return get_similar_jobs(db, user.id, job_id, limit)


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("", response_model=JobOut, status_code=201)
def create_job(payload: JobCreate, db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    company = db.query(Company).filter(Company.owner_id == user.id).first()
    job = Job(**payload.model_dump(), company_id=company.id, recruiter_id=user.id)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("/mine/list", response_model=list[JobOut])
def my_jobs(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    return db.query(Job).filter(Job.recruiter_id == user.id).order_by(Job.posted_at.desc()).all()


@router.put("/{job_id}", response_model=JobOut)
def update_job(job_id: int, payload: JobUpdate, db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(job, field, value)
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=204)
def delete_job(job_id: int, db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
