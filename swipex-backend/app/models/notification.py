import enum
from datetime import datetime, timezone
from sqlalchemy import Integer, String, DateTime, ForeignKey, Boolean, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class NotificationType(str, enum.Enum):
    NEW_APPLICANT = "NEW_APPLICANT"        # recruiter: someone applied to your job
    STATUS_CHANGE = "STATUS_CHANGE"        # job seeker: your application status changed
    NEW_MATCH = "NEW_MATCH"                # job seeker: a strong recommendation appeared
    SYSTEM = "SYSTEM"                      # generic/admin broadcast


class Notification(Base):
    """A lightweight, polled notification — not a chat message, just a pointer to something that happened."""
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    type: Mapped[NotificationType] = mapped_column(Enum(NotificationType), default=NotificationType.SYSTEM)
    title: Mapped[str] = mapped_column(String, default="")
    message: Mapped[str] = mapped_column(String, default="")
    link: Mapped[str] = mapped_column(String, default="")  # frontend route to deep-link to, e.g. /job-seeker/applications
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User")
