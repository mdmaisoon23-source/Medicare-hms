import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Appointment(Base):
    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    doctor_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("doctors.id"), nullable=False, index=True)
    slot_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("appointment_slots.id"), nullable=True, index=True)
    visit_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("patient_visits.id"), nullable=True, index=True)
    appointment_date: Mapped[sa.Date] = mapped_column(sa.Date, nullable=False, index=True)
    appointment_type: Mapped[str] = mapped_column(sa.String(20), default="booked", nullable=False)
    status: Mapped[str] = mapped_column(sa.String(30), default="scheduled", nullable=False, index=True)
    token_number: Mapped[int | None] = mapped_column(sa.Integer, nullable=True, index=True)
    reason: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    created_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)

    __table_args__ = (
        sa.Index("idx_appointments_hospital_doctor_date", "hospital_id", "doctor_id", "appointment_date"),
    )
