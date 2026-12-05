import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class HospitalBranding(Base):
    __tablename__ = "hospital_branding"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    hospital_id: Mapped[str] = mapped_column(
        sa.String(36),
        sa.ForeignKey("hospitals.id"),
        nullable=False,
        unique=True,
        index=True,
    )
    app_name: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    short_name: Mapped[str] = mapped_column(sa.String(100), nullable=False)
    tagline: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    footer_text: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    support_email: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    support_phone: Mapped[str | None] = mapped_column(sa.String(50), nullable=True)
    website_url: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    primary_color: Mapped[str | None] = mapped_column(sa.CHAR(7), nullable=True)
    secondary_color: Mapped[str | None] = mapped_column(sa.CHAR(7), nullable=True)
    logo_asset_id: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
    logo_dark_asset_id: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
    favicon_asset_id: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
    login_art_asset_id: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
    legal_name: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    registration_no: Mapped[str | None] = mapped_column(sa.String(100), nullable=True)
    document_footer_text: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    email_from_name: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    email_reply_to: Mapped[str | None] = mapped_column(sa.String(255), nullable=True)
    version: Mapped[int] = mapped_column(sa.Integer, default=1, server_default=sa.text("1"), nullable=False)
    updated_at: Mapped[sa.DateTime | None] = mapped_column(
        sa.DateTime(timezone=True),
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
        nullable=True,
    )
    updated_by: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
