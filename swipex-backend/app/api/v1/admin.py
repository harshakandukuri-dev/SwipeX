from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.job import Job
from app.schemas.user import UserOut
from app.schemas.job import JobOut
from app.api.v1.deps import require_role

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_role(RoleEnum.admin))):
    return db.query(User).all()


@router.get("/jobs", response_model=list[JobOut])
def list_all_jobs(db: Session = Depends(get_db), _: User = Depends(require_role(RoleEnum.admin))):
    return db.query(Job).all()


@router.delete("/users/{user_id}", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db), _: User = Depends(require_role(RoleEnum.admin))):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
