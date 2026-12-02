import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class LabSample(Base):
    __tablename__ = "lab_samples"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    lab_order_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("lab_orders.id"), nullable=False, index=True)
    sample_id: Mapped[str] = mapped_column(sa.String(50), unique=True, nullable=False, index=True)
    collected_by: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    collected_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    received_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(sa.String(30), default="pending", nullable=False, index=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
