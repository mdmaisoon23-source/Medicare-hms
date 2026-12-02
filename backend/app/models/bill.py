import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Bill(Base):
    __tablename__ = "bills"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    patient_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("patients.id"), nullable=False, index=True)
    appointment_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("appointments.id"), nullable=True, index=True)
    bill_number: Mapped[str] = mapped_column(sa.String(50), unique=True, nullable=False, index=True)
    bill_type: Mapped[str] = mapped_column(sa.String(30), nullable=False)
    subtotal: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    tax_amount: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    discount_amount: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    grand_total: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    amount_paid: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    amount_due: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    payment_mode: Mapped[str | None] = mapped_column(sa.String(20), nullable=True)
    status: Mapped[str] = mapped_column(sa.String(30), default="draft", nullable=False, index=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
