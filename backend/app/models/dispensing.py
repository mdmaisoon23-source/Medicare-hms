import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Dispensing(Base):
    __tablename__ = "dispensings"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    prescription_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("e_prescriptions.id"), nullable=True, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    pharmacist_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=False, index=True)
    dispensed_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False, index=True)
    total_amount: Mapped[float] = mapped_column(sa.Numeric(10, 2), default=0.0, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
