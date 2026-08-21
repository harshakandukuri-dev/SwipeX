from sqlalchemy import ForeignKey, Integer, String, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True)

    display_name: Mapped[str] = mapped_column(String, default="")
    bio: Mapped[str] = mapped_column(String, default="")
    location: Mapped[str] = mapped_column(String, default="")
    experience_level: Mapped[str] = mapped_column(String, default="FRESHER")  # FRESHER, MID, SENIOR
    skills: Mapped[list] = mapped_column(JSON, default=list)
    resume_text: Mapped[str] = mapped_column(String, default="")

    # Learned preference weights, updated as the user swipes. Powers recommendations.
    skill_weights: Mapped[dict] = mapped_column(JSON, default=dict)
    location_weights: Mapped[dict] = mapped_column(JSON, default=dict)
    job_type_weights: Mapped[dict] = mapped_column(JSON, default=dict)
    experience_weights: Mapped[dict] = mapped_column(JSON, default=dict)
    company_weights: Mapped[dict] = mapped_column(JSON, default=dict)

    user = relationship("User", back_populates="profile")
