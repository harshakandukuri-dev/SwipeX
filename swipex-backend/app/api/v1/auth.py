from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.company import Company
from app.schemas.user import UserCreate, UserLogin, UserOut, Token
from app.core.security import hash_password, verify_password, create_access_token
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.username == payload.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    if user.role.value == "job_seeker":
        db.add(Profile(user_id=user.id, display_name=user.full_name or user.username))
    elif user.role.value == "recruiter":
        db.add(Company(owner_id=user.id, name=f"{user.full_name or user.username}'s Company",
                        logo_letter=(user.full_name or user.username or "C")[0].upper()))
    db.commit()

    token = create_access_token(subject=str(user.id), role=user.role.value)
    return Token(access_token=token, role=user.role, username=user.username, user_id=user.id)


@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == payload.username).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    if user.role != payload.role:
        raise HTTPException(status_code=401, detail=f"That account isn't registered as {payload.role.value}")
    token = create_access_token(subject=str(user.id), role=user.role.value)
    return Token(access_token=token, role=user.role, username=user.username, user_id=user.id)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
