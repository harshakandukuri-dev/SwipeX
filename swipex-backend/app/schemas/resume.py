from datetime import datetime
from pydantic import BaseModel


class ResumeCreate(BaseModel):
    label: str = "My Resume"
    content: str = ""
    is_primary: bool = False


class ResumeOut(BaseModel):
    id: int
    label: str
    content: str
    is_primary: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ATSAnalysisRequest(BaseModel):
    job_id: int
    resume_text: str | None = None  # if omitted, uses the seeker's primary resume / profile resume_text


class ATSAnalysisOut(BaseModel):
    job_id: int
    job_title: str
    score: int
    matched_skills: list[str]
    missing_skills: list[str]
    keyword_matches: int
    total_keywords: int
    suggestions: list[str]
