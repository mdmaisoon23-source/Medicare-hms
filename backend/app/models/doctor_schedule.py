import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class DoctorSchedule(Base):
    __tablename__ = "doctor_schedules"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    doctor_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("doctors.id"), nullable=False, index=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    day_of_week: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    start_time: Mapped[str] = mapped_column(sa.String(8), nullable=False)
    end_time: Mapped[str] = mapped_column(sa.String(8), nullable=False)
    slot_duration_minutes: Mapped[int] = mapped_column(sa.Integer, default=15, nullable=False)
    break_start: Mapped[str | None] = mapped_column(sa.String(8), nullable=True)
    break_end: Mapped[str | None] = mapped_column(sa.String(8), nullable=True)
    is_active: Mapped[bool] = mapped_column(sa.Boolean, default=True, nullable=False)
