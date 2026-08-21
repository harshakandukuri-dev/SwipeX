from pydantic import BaseModel, EmailStr
from app.models.user import RoleEnum


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: str = ""
    role: RoleEnum = RoleEnum.job_seeker


class UserLogin(BaseModel):
    username: str
    password: str
    role: RoleEnum


class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    full_name: str
    role: RoleEnum

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: RoleEnum
    username: str
    user_id: int
