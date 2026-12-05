import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class HospitalDomain(Base):
    __tablename__ = "hospital_domains"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(
        sa.String(36),
        sa.ForeignKey("hospitals.id"),
        nullable=False,
        index=True,
    )
    hostname: Mapped[str] = mapped_column(sa.String(255), unique=True, nullable=False, index=True)
    verified: Mapped[bool] = mapped_column(
        sa.Boolean,
        default=False,
        server_default=sa.false(),
        nullable=False,
    )
    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        server_default=sa.func.now(),
        nullable=False,
    )
