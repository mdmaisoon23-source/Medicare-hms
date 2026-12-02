import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class LabOrder(Base):
    __tablename__ = "lab_orders"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    consultation_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("consultations.id"), nullable=True, index=True)
    test_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("lab_tests.id"), nullable=False, index=True)
    appointment_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("appointments.id"), nullable=True, index=True)
    ordered_by: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=False, index=True)
    order_date: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False, index=True)
    status: Mapped[str] = mapped_column(sa.String(30), default="ordered", nullable=False, index=True)
    result_value: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    result_file_url: Mapped[str | None] = mapped_column(sa.String(500), nullable=True)
    verified_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    verified_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
