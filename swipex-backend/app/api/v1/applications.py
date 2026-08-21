from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.application import Application
from app.models.job import Job
from app.schemas.application import ApplicationOut, ApplicantOut, ApplicationStatusUpdate
from app.api.v1.deps import require_role
from app.services.notification_service import notify
from app.models.notification import NotificationType

router = APIRouter(prefix="/applications", tags=["applications"])


@router.get("/mine", response_model=list[ApplicationOut])
def my_applications(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.job_seeker))):
    return db.query(Application).filter(Application.user_id == user.id).order_by(Application.applied_at.desc()).all()


@router.get("/job/{job_id}", response_model=list[ApplicantOut])
def applicants_for_job(job_id: int, db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    apps = db.query(Application).filter(Application.job_id == job_id).all()
    return [ApplicantOut(id=a.id, status=a.status, applied_at=a.applied_at, applicant=a.user) for a in apps]


@router.get("/mine/all", response_model=list[ApplicantOut])
def all_my_applicants(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    apps = (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .filter(Job.recruiter_id == user.id)
        .all()
    )
    return [ApplicantOut(id=a.id, status=a.status, applied_at=a.applied_at, applicant=a.user) for a in apps]


@router.put("/{application_id}/status", response_model=ApplicantOut)
def update_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.recruiter)),
):
    app_ = db.query(Application).filter(Application.id == application_id).first()
    if not app_ or app_.job.recruiter_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found")
    app_.status = payload.status
    notify(
        db,
        user_id=app_.user_id,
        type=NotificationType.STATUS_CHANGE,
        title="Application update",
        message=f"Your application for {app_.job.title} is now {payload.status.value}.",
        link="/job-seeker/applications",
    )
    db.commit()
    db.refresh(app_)
    return ApplicantOut(id=app_.id, status=app_.status, applied_at=app_.applied_at, applicant=app_.user)
