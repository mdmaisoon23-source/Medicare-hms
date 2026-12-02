import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class AppointmentSlot(Base):
    __tablename__ = "appointment_slots"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    schedule_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("doctor_schedules.id"), nullable=False, index=True)
    appointment_date: Mapped[sa.Date] = mapped_column(sa.Date, nullable=False, index=True)
    start_time: Mapped[str] = mapped_column(sa.String(8), nullable=False)
    end_time: Mapped[str] = mapped_column(sa.String(8), nullable=False)
    is_booked: Mapped[bool] = mapped_column(sa.Boolean, default=False, nullable=False)
    booked_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True)
