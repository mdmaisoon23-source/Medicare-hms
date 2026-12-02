import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Admission(Base):
    __tablename__ = "admissions"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    bed_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("beds.id"), nullable=True, index=True)
    admitted_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    admission_date: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False)
    discharge_date: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    diagnosis: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    status: Mapped[str] = mapped_column(sa.String(30), default="admitted", nullable=False, index=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
