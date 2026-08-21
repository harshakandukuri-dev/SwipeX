from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.job import Job
from app.models.application import Application, ApplicationStatus
from app.models.swipe import Swipe, SwipeDirection
from app.models.resume import Resume
from app.api.v1.deps import require_role

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/job-seeker")
def job_seeker_analytics(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.job_seeker))):
    swipes = db.query(Swipe).filter(Swipe.user_id == user.id).all()
    apps = db.query(Application).filter(Application.user_id == user.id).all()
    liked_job_ids = [s.job_id for s in swipes if s.direction == SwipeDirection.RIGHT]
    liked_jobs = db.query(Job).filter(Job.id.in_(liked_job_ids)).all() if liked_job_ids else []

    return {
        "swipes_right": sum(1 for s in swipes if s.direction == SwipeDirection.RIGHT),
        "swipes_left": sum(1 for s in swipes if s.direction == SwipeDirection.LEFT),
        "applications_total": len(apps),
        "applications_by_status": {
            "APPLIED": sum(1 for a in apps if a.status == ApplicationStatus.APPLIED),
            "SHORTLISTED": sum(1 for a in apps if a.status == ApplicationStatus.SHORTLISTED),
            "INTERVIEW": sum(1 for a in apps if a.status == ApplicationStatus.INTERVIEW),
            "REJECTED": sum(1 for a in apps if a.status == ApplicationStatus.REJECTED),
            "HIRED": sum(1 for a in apps if a.status == ApplicationStatus.HIRED),
        },
        "resumes_saved": db.query(Resume).filter(Resume.user_id == user.id).count(),
        "liked_low_competition": sum(1 for j in liked_jobs if j.competition_level.value == "LOW"),
        "liked_high_competition": sum(1 for j in liked_jobs if j.competition_level.value == "HIGH"),
    }


@router.get("/recruiter")
def recruiter_analytics(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    jobs = db.query(Job).filter(Job.recruiter_id == user.id).all()
    job_ids = [j.id for j in jobs]
    apps = db.query(Application).filter(Application.job_id.in_(job_ids)).all() if job_ids else []

    return {
        "total_jobs_posted": len(jobs),
        "active_jobs": sum(1 for j in jobs if j.is_active),
        "closed_jobs": sum(1 for j in jobs if not j.is_active),
        "total_applicants": len(apps),
        "shortlisted": sum(1 for a in apps if a.status == ApplicationStatus.SHORTLISTED),
        "interview": sum(1 for a in apps if a.status == ApplicationStatus.INTERVIEW),
        "rejected": sum(1 for a in apps if a.status == ApplicationStatus.REJECTED),
        "hired": sum(1 for a in apps if a.status == ApplicationStatus.HIRED),
    }


@router.get("/admin")
def admin_analytics(db: Session = Depends(get_db), _: User = Depends(require_role(RoleEnum.admin))):
    from app.models.user import User as U
    return {
        "total_users": db.query(U).count(),
        "job_seekers": db.query(U).filter(U.role == RoleEnum.job_seeker).count(),
        "recruiters": db.query(U).filter(U.role == RoleEnum.recruiter).count(),
        "total_jobs": db.query(Job).count(),
        "total_applications": db.query(Application).count(),
    }
