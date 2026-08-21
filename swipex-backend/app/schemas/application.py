from datetime import datetime
from pydantic import BaseModel
from app.models.application import ApplicationStatus
from app.schemas.job import JobOut
from app.schemas.user import UserOut


class ApplicationOut(BaseModel):
    id: int
    status: ApplicationStatus
    applied_at: datetime
    job: JobOut

    class Config:
        from_attributes = True


class ApplicantOut(BaseModel):
    id: int
    status: ApplicationStatus
    applied_at: datetime
    applicant: UserOut

    class Config:
        from_attributes = True


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus
