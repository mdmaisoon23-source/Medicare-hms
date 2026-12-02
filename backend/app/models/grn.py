import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class GRN(Base):
    __tablename__ = "grn"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    po_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("purchase_orders.id"), nullable=True, index=True)
    grn_number: Mapped[str] = mapped_column(sa.String(50), unique=True, nullable=False, index=True)
    received_date: Mapped[sa.Date] = mapped_column(sa.Date, nullable=False)
    received_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    total_amount: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
