"""
Dynamic, preference-learning job recommendation engine.

How it works
------------
Every job seeker has a `Profile` with five weight dictionaries:
    skill_weights, location_weights, job_type_weights,
    experience_weights, company_weights

Whenever a user swipes RIGHT (likes / saves / applies to) a job, we
reinforce every attribute of that job in the matching weight dict
(a small positive increment). A LEFT swipe (skip) applies a smaller
negative decrement, so the model also learns what to avoid.

Because weights persist on the profile, every future recommendation
call re-scores the *entire* pool of not-yet-swiped jobs against the
freshest weights -> the feed adapts immediately after each swipe.
This is a lightweight content-based recommender (no external AI
service required), but it is easy to swap `score_job` for a call to
an LLM/embedding API later without touching the rest of the app.
"""

from sqlalchemy.orm import Session

from app.models.job import Job
from app.models.profile import Profile
from app.models.swipe import Swipe, SwipeDirection

# How much a single swipe moves the needle. Right swipes teach faster
# than left swipes penalize, so the feed leans into what users *want*.
LIKE_INCREMENT = 3.0
SKIP_DECREMENT = -1.0

# Relative importance of each signal when scoring a job 0-100.
WEIGHTS = {
    "skill": 45,
    "location": 15,
    "job_type": 10,
    "experience": 15,
    "company": 10,
    "recency": 5,
}


def _bump(d: dict, key: str, amount: float) -> None:
    if not key:
        return
    d[key] = round(d.get(key, 0.0) + amount, 3)


def learn_from_swipe(profile: Profile, job: Job, direction: SwipeDirection) -> None:
    """Update the user's learned preference weights after a swipe."""
    amount = LIKE_INCREMENT if direction == SwipeDirection.RIGHT else SKIP_DECREMENT

    skill_w = dict(profile.skill_weights or {})
    for skill in job.skills or []:
        _bump(skill_w, skill.lower(), amount)
    profile.skill_weights = skill_w

    loc_w = dict(profile.location_weights or {})
    _bump(loc_w, (job.location or "").lower(), amount)
    if job.is_remote:
        _bump(loc_w, "remote", amount)
    profile.location_weights = loc_w

    type_w = dict(profile.job_type_weights or {})
    _bump(type_w, job.job_type.value, amount)
    profile.job_type_weights = type_w

    exp_w = dict(profile.experience_weights or {})
    _bump(exp_w, job.experience_level.value, amount)
    profile.experience_weights = exp_w

    comp_w = dict(profile.company_weights or {})
    _bump(comp_w, str(job.company_id), amount)
    profile.company_weights = comp_w


def _normalize(weights: dict) -> dict:
    """Scale weights to a 0-1 range so scores stay comparable across users."""
    if not weights:
        return {}
    max_val = max(weights.values()) or 1
    if max_val <= 0:
        return {k: 0.0 for k in weights}
    return {k: max(0.0, v) / max_val for k, v in weights.items()}


def score_job(job: Job, profile: Profile) -> tuple[int, list[str]]:
    """Return (0-100 match score, human-readable reasons) for a job."""
    reasons: list[str] = []
    total = 0.0

    skill_w = _normalize(profile.skill_weights or {})
    job_skills = [s.lower() for s in (job.skills or [])]
    if job_skills:
        matched = [s for s in job_skills if skill_w.get(s, 0) > 0]
        # Also credit the seeker's stated profile skills (cold-start signal)
        stated_skills = {s.lower() for s in (profile.skills or [])}
        stated_match = [s for s in job_skills if s in stated_skills]
        skill_score = (
            (sum(skill_w.get(s, 0) for s in job_skills) / len(job_skills))
            if any(skill_w.get(s, 0) > 0 for s in job_skills)
            else (len(stated_match) / len(job_skills) if stated_match else 0)
        )
        total += skill_score * WEIGHTS["skill"]
        if matched:
            reasons.append(f"Matches skills you've liked before: {', '.join(matched[:3])}")
        elif stated_match:
            reasons.append(f"Matches your profile skills: {', '.join(stated_match[:3])}")

    loc_w = _normalize(profile.location_weights or {})
    loc_key = "remote" if job.is_remote else (job.location or "").lower()
    loc_score = loc_w.get(loc_key, 0)
    total += loc_score * WEIGHTS["location"]
    if loc_score > 0.5:
        reasons.append(f"You often like jobs in {job.location or 'remote'}")

    type_w = _normalize(profile.job_type_weights or {})
    type_score = type_w.get(job.job_type.value, 0)
    total += type_score * WEIGHTS["job_type"]

    exp_w = _normalize(profile.experience_weights or {})
    exp_score = exp_w.get(job.experience_level.value, 0)
    if exp_score == 0 and profile.experience_level == job.experience_level.value:
        exp_score = 0.5
        reasons.append("Matches your experience level")
    total += exp_score * WEIGHTS["experience"]

    comp_w = _normalize(profile.company_weights or {})
    comp_score = comp_w.get(str(job.company_id), 0)
    total += comp_score * WEIGHTS["company"]
    if comp_score > 0.5:
        reasons.append(f"You've liked jobs at {job.company.name} before")

    # Slight recency boost so freshly posted jobs surface even with no signal yet.
    total += WEIGHTS["recency"]

    if not reasons:
        reasons.append("New opportunity picked for you")

    return min(100, round(total)), reasons


def get_similar_jobs(db: Session, user_id: int, job_id: int, limit: int = 6) -> list[dict]:
    """Given a job the seeker just liked, immediately surface similar,
    not-yet-swiped jobs — used right after a RIGHT swipe / Apply action so
    the "you'll like this too" effect is instant, not just on next refresh.
    """
    anchor = db.query(Job).filter(Job.id == job_id).first()
    if not anchor:
        return []

    swiped_job_ids = {
        s.job_id for s in db.query(Swipe.job_id).filter(Swipe.user_id == user_id).all()
    }
    swiped_job_ids.add(job_id)

    anchor_skills = {s.lower() for s in (anchor.skills or [])}
    candidates = (
        db.query(Job)
        .filter(Job.is_active.is_(True))
        .filter(~Job.id.in_(swiped_job_ids) if swiped_job_ids else True)
        .all()
    )

    scored = []
    for job in candidates:
        job_skills = {s.lower() for s in (job.skills or [])}
        overlap = anchor_skills & job_skills
        if not overlap:
            continue
        similarity = len(overlap) / max(1, len(anchor_skills | job_skills))
        bonus = 0.15 if job.company_id == anchor.company_id else 0
        bonus += 0.1 if job.is_remote == anchor.is_remote else 0
        bonus += 0.1 if job.experience_level == anchor.experience_level else 0
        scored.append({
            "job": job,
            "match_score": min(100, round((similarity + bonus) * 100)),
            "reasons": [f"Because you liked {anchor.title}, shares skills: {', '.join(sorted(overlap)[:3])}"],
        })

    scored.sort(key=lambda r: r["match_score"], reverse=True)
    return scored[:limit]


def get_recommendations(db: Session, user_id: int, limit: int = 20) -> list[dict]:
    """Return the ranked, not-yet-swiped job feed for a job seeker."""
    profile = db.query(Profile).filter(Profile.user_id == user_id).first()

    swiped_job_ids = {
        s.job_id for s in db.query(Swipe.job_id).filter(Swipe.user_id == user_id).all()
    }

    jobs = (
        db.query(Job)
        .filter(Job.is_active.is_(True))
        .filter(~Job.id.in_(swiped_job_ids) if swiped_job_ids else True)
        .all()
    )

    if profile is None:
        # No profile yet: just return newest jobs first.
        jobs.sort(key=lambda j: j.posted_at, reverse=True)
        return [{"job": j, "match_score": 50, "reasons": ["Recently posted"]} for j in jobs[:limit]]

    scored = []
    for job in jobs:
        score, reasons = score_job(job, profile)
        scored.append({"job": job, "match_score": score, "reasons": reasons})

    scored.sort(key=lambda r: r["match_score"], reverse=True)
    return scored[:limit]
