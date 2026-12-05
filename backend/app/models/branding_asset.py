import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class BrandingAsset(Base):
    __tablename__ = "branding_assets"
    __table_args__ = (
        sa.CheckConstraint(
            "kind IN ('logo', 'logo_dark', 'favicon', 'login_art')",
            name="ck_branding_assets_kind",
        ),
    )

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(
        sa.String(36),
        sa.ForeignKey("hospitals.id"),
        nullable=False,
        index=True,
    )
    kind: Mapped[str] = mapped_column(sa.String(20), nullable=False)
    content_type: Mapped[str] = mapped_column(sa.String(100), nullable=False)
    byte_size: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    sha256: Mapped[str] = mapped_column(sa.String(64), nullable=False)
    width: Mapped[int | None] = mapped_column(sa.Integer, nullable=True)
    height: Mapped[int | None] = mapped_column(sa.Integer, nullable=True)
    data: Mapped[bytes] = mapped_column(sa.LargeBinary, nullable=False, deferred=True)
    created_at: Mapped[sa.DateTime] = mapped_column(
        sa.DateTime(timezone=True),
        server_default=sa.func.now(),
        nullable=False,
    )
