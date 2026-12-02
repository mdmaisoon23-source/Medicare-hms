import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    user_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("users.id"), nullable=True, index=True)
    action: Mapped[str] = mapped_column(sa.String(30), nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(sa.String(50), nullable=False, index=True)
    entity_id: Mapped[str] = mapped_column(sa.String(36), nullable=False, index=True)
    old_values: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    new_values: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    ip_address: Mapped[str | None] = mapped_column(sa.String(45), nullable=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), nullable=False, index=True)

    __table_args__ = (
        sa.Index("idx_audit_logs_entity", "entity_type", "entity_id"),
    )
