from pydantic import BaseModel
from app.models.swipe import SwipeDirection


class SwipeCreate(BaseModel):
    job_id: int
    direction: SwipeDirection


class SwipeOut(BaseModel):
    id: int
    job_id: int
    direction: SwipeDirection

    class Config:
        from_attributes = True
