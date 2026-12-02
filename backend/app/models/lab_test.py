import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class LabTest(Base):
    __tablename__ = "lab_tests"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    category: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    price: Mapped[float] = mapped_column(sa.Numeric(10, 2), default=0.0, nullable=False)
    sample_type: Mapped[str | None] = mapped_column(sa.String(50), nullable=True)
    normal_range: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    unit: Mapped[str | None] = mapped_column(sa.String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(sa.Boolean, default=True, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
