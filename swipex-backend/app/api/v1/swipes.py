from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.job import Job
from app.models.profile import Profile
from app.models.swipe import Swipe, SwipeDirection
from app.models.application import Application
from app.schemas.swipe import SwipeCreate, SwipeOut
from app.api.v1.deps import require_role
from app.services.recommendation_service import learn_from_swipe
from app.services.notification_service import notify
from app.models.notification import NotificationType

router = APIRouter(prefix="/swipes", tags=["swipes"])


@router.post("", response_model=SwipeOut, status_code=201)
def create_swipe(
    payload: SwipeCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    job = db.query(Job).filter(Job.id == payload.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = db.query(Swipe).filter(Swipe.user_id == user.id, Swipe.job_id == job.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already swiped on this job")

    swipe = Swipe(user_id=user.id, job_id=job.id, direction=payload.direction)
    db.add(swipe)

    # This is the core "learns from what you like" logic: every swipe
    # updates the seeker's preference weights so the very next
    # recommendation call reflects it.
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    if profile:
        learn_from_swipe(profile, job, payload.direction)

    if payload.direction == SwipeDirection.RIGHT:
        job.applicant_count += 1
        if not db.query(Application).filter(Application.user_id == user.id, Application.job_id == job.id).first():
            db.add(Application(user_id=user.id, job_id=job.id))
            notify(
                db,
                user_id=job.recruiter_id,
                type=NotificationType.NEW_APPLICANT,
                title="New applicant",
                message=f"{user.username} applied to {job.title}.",
                link="/recruiter/applicants",
            )

    db.commit()
    db.refresh(swipe)
    return swipe
