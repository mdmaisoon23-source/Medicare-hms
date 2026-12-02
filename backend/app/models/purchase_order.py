import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    supplier_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("suppliers.id"), nullable=False, index=True)
    po_number: Mapped[str] = mapped_column(sa.String(50), unique=True, nullable=False, index=True)
    order_date: Mapped[sa.Date] = mapped_column(sa.Date, nullable=False)
    total_amount: Mapped[float] = mapped_column(sa.Numeric(12, 2), default=0.0, nullable=False)
    status: Mapped[str] = mapped_column(sa.String(30), default="draft", nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
