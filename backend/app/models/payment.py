import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Payment(Base):
    __tablename__ = "payments"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    bill_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("bills.id"), nullable=False, index=True)
    amount: Mapped[float] = mapped_column(sa.Numeric(12, 2), nullable=False)
    mode: Mapped[str] = mapped_column(sa.String(20), nullable=False)
    transaction_id: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    paid_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False, index=True)
    received_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
