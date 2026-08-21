from pydantic import BaseModel


class CompanyCreate(BaseModel):
    name: str
    description: str = ""
    industry: str = ""
    location: str = ""
    website: str = ""
    is_startup: bool = False


class CompanyOut(BaseModel):
    id: int
    name: str
    description: str
    industry: str
    location: str
    website: str
    is_startup: bool
    logo_letter: str

    class Config:
        from_attributes = True
