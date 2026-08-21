from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RoleEnum
from app.models.company import Company
from app.schemas.company import CompanyCreate, CompanyOut
from app.api.v1.deps import require_role, get_current_user

router = APIRouter(prefix="/companies", tags=["companies"])


@router.get("", response_model=list[CompanyOut])
def list_companies(startup_only: bool = False, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    q = db.query(Company)
    if startup_only:
        q = q.filter(Company.is_startup.is_(True))
    return q.all()


@router.get("/me", response_model=CompanyOut)
def my_company(db: Session = Depends(get_db), user: User = Depends(require_role(RoleEnum.recruiter))):
    company = db.query(Company).filter(Company.owner_id == user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@router.put("/me", response_model=CompanyOut)
def update_my_company(
    payload: CompanyCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role(RoleEnum.recruiter)),
):
    company = db.query(Company).filter(Company.owner_id == user.id).first()
    for field, value in payload.model_dump().items():
        setattr(company, field, value)
    db.commit()
    db.refresh(company)
    return company
