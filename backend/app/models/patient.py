import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    user_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    uhid: Mapped[str] = mapped_column(sa.String(50), unique=True, nullable=False, index=True)
    first_name: Mapped[str] = mapped_column(sa.String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(sa.String(100), nullable=False)
    date_of_birth: Mapped[sa.Date | None] = mapped_column(sa.Date, nullable=True)
    gender: Mapped[str | None] = mapped_column(sa.String(20), nullable=True)
    blood_group: Mapped[str | None] = mapped_column(sa.String(10), nullable=True)
    phone: Mapped[str | None] = mapped_column(sa.String(20), nullable=True)
    address: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    emergency_contact_name: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    emergency_contact_phone: Mapped[str | None] = mapped_column(sa.String(20), nullable=True)
    allergies: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    chronic_conditions: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(sa.Boolean, default=True, nullable=False)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())
    deleted_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
