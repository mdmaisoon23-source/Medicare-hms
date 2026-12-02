import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class EPrescription(Base):
    __tablename__ = "e_prescriptions"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    consultation_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("consultations.id"), nullable=False, index=True)
    medicine_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("medicines.id"), nullable=True, index=True)
    dosage: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    frequency: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    duration_days: Mapped[int | None] = mapped_column(sa.Integer, nullable=True)
    quantity: Mapped[int] = mapped_column(sa.Integer, default=1, nullable=False)
    instructions: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    is_dispensed: Mapped[bool] = mapped_column(sa.Boolean, default=False, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
