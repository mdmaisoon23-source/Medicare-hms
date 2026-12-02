import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Consultation(Base):
    __tablename__ = "consultations"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    visit_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("patient_visits.id"), nullable=True, index=True)
    doctor_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("doctors.id"), nullable=False, index=True)
    consultation_date: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False, index=True)
    vitals: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    symptoms: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    diagnosis: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    notes: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    follow_up_date: Mapped[sa.Date | None] = mapped_column(sa.Date, nullable=True)
    next_appointment_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("appointments.id"), nullable=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
