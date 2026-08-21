from datetime import datetime
from pydantic import BaseModel
from app.models.job import JobType, ExperienceLevel, CompetitionLevel
from app.schemas.company import CompanyOut


class JobCreate(BaseModel):
    title: str
    description: str = ""
    location: str = ""
    job_type: JobType = JobType.FULL_TIME
    experience_level: ExperienceLevel = ExperienceLevel.FRESHER
    skills: list[str] = []
    salary_min: int = 0
    salary_max: int = 0
    is_remote: bool = False


class JobUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    location: str | None = None
    job_type: JobType | None = None
    experience_level: ExperienceLevel | None = None
    skills: list[str] | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    is_remote: bool | None = None
    is_active: bool | None = None


class JobOut(BaseModel):
    id: int
    title: str
    description: str
    location: str
    job_type: JobType
    experience_level: ExperienceLevel
    skills: list[str]
    salary_min: int
    salary_max: int
    is_remote: bool
    is_active: bool
    applicant_count: int
    competition_level: CompetitionLevel
    posted_at: datetime
    company: CompanyOut

    class Config:
        from_attributes = True


class JobRecommendation(BaseModel):
    job: JobOut
    match_score: int
    reasons: list[str]
