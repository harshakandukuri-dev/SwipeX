from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.profile import Profile
from app.schemas.profile import ProfileUpdate, ProfileOut
from app.api.v1.deps import require_role

router = APIRouter(prefix="/profile", tags=["profile"])


def _top_weights(weights: dict, limit: int = 5) -> list[dict]:
    positive = {k: v for k, v in (weights or {}).items() if v > 0}
    if not positive:
        return []
    max_val = max(positive.values())
    ranked = sorted(positive.items(), key=lambda kv: kv[1], reverse=True)[:limit]
    return [{"label": k, "weight": round(v / max_val, 3)} for k, v in ranked]


@router.get("/me/taste-profile")
def get_my_taste_profile(
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    """Normalized view of what the recommendation engine has learned so
    far, so the UI can show the person exactly why their feed looks the
    way it does — e.g. a 'top skills you keep liking' bar chart."""
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    if not profile:
        return {"top_skills": [], "top_locations": [], "has_learned_signal": False}

    top_skills = _top_weights(profile.skill_weights)
    top_locations = _top_weights(profile.location_weights)
    return {
        "top_skills": top_skills,
        "top_locations": top_locations,
        "has_learned_signal": bool(top_skills or top_locations),
    }


@router.get("/me", response_model=ProfileOut)
def get_my_profile(
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    return db.query(Profile).filter(Profile.user_id == user.id).first()


@router.put("/me", response_model=ProfileOut)
def update_my_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.job_seeker)),
):
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile
