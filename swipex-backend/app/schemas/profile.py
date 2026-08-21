from pydantic import BaseModel


class ProfileUpdate(BaseModel):
    display_name: str | None = None
    bio: str | None = None
    location: str | None = None
    experience_level: str | None = None
    skills: list[str] | None = None
    resume_text: str | None = None


class ProfileOut(BaseModel):
    id: int
    display_name: str
    bio: str
    location: str
    experience_level: str
    skills: list[str]
    resume_text: str

    class Config:
        from_attributes = True
