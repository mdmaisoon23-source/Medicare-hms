import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Bed(Base):
    __tablename__ = "beds"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    ward_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("wards.id"), nullable=False, index=True)
    bed_number: Mapped[str] = mapped_column(sa.String(20), nullable=False)
    bed_type: Mapped[str] = mapped_column(sa.String(30), nullable=False)
    daily_rate: Mapped[float] = mapped_column(sa.Numeric(10, 2), default=0.0, nullable=False)
    status: Mapped[str] = mapped_column(sa.String(30), default="vacant", nullable=False, index=True)
    is_active: Mapped[bool] = mapped_column(sa.Boolean, default=True, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
