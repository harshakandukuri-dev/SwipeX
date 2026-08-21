import enum
from datetime import datetime, timezone
from sqlalchemy import Integer, String, DateTime, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SwipeDirection(str, enum.Enum):
    LEFT = "LEFT"    # skip
    RIGHT = "RIGHT"  # like / apply-save


class Swipe(Base):
    __tablename__ = "swipes"
    __table_args__ = (UniqueConstraint("user_id", "job_id", name="uq_user_job_swipe"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"))
    direction: Mapped[SwipeDirection] = mapped_column(Enum(SwipeDirection))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="swipes")
    job = relationship("Job", back_populates="swipes")
