import re
from typing import Optional

from pydantic import BaseModel, field_validator

COLOR_PATTERN = re.compile(r"^#[0-9a-fA-F]{6}$")


def _validate_hex_color(value: Optional[str]) -> Optional[str]:
    if value is None:
        return value
    if not COLOR_PATTERN.match(value):
        raise ValueError("color must match #RRGGBB")
    return value


class BrandingWrite(BaseModel):
    """Fields accepted when a tenant administrator writes branding."""

    app_name: str
    short_name: str
    tagline: Optional[str] = None
    footer_text: Optional[str] = None
    support_email: Optional[str] = None
    support_phone: Optional[str] = None
    website_url: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    logo_asset_id: Optional[str] = None
    logo_dark_asset_id: Optional[str] = None
    favicon_asset_id: Optional[str] = None
    login_art_asset_id: Optional[str] = None
    legal_name: Optional[str] = None
    registration_no: Optional[str] = None
    document_footer_text: Optional[str] = None
    email_from_name: Optional[str] = None
    email_reply_to: Optional[str] = None
    version: int = 1

    @field_validator("primary_color", "secondary_color")
    @classmethod
    def validate_color(cls, value: Optional[str]) -> Optional[str]:
        return _validate_hex_color(value)


class PublicBrandingOut(BaseModel):
    hospital_code: str
    version: int
    app_name: str
    short_name: str
    tagline: Optional[str] = None
    footer_text: Optional[str] = None
    support_email: Optional[str] = None
    support_phone: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    logo_url: Optional[str] = None
    logo_dark_url: Optional[str] = None
    favicon_url: Optional[str] = None
    login_art_url: Optional[str] = None
