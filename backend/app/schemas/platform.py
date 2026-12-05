import re
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

COLOR_PATTERN = re.compile(r"^#[0-9a-fA-F]{6}$")
CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def _clean_text(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    return CONTROL_CHARS.sub("", value).strip()


def _validate_hex_color(value: Optional[str]) -> Optional[str]:
    if value is None:
        return value
    if not COLOR_PATTERN.match(value):
        raise ValueError("color must match #RRGGBB")
    return value.lower()


def _relative_luminance(hex_color: str) -> float:
    channels = [int(hex_color[index : index + 2], 16) / 255 for index in (1, 3, 5)]

    def linearise(channel: float) -> float:
        if channel <= 0.03928:
            return channel / 12.92
        return ((channel + 0.055) / 1.055) ** 2.4

    red, green, blue = (linearise(channel) for channel in channels)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def _contrast_against_white(hex_color: str) -> float:
    luminance = _relative_luminance(hex_color)
    return (1.0 + 0.05) / (luminance + 0.05)


class BrandingFields(BaseModel):
    app_name: Optional[str] = Field(default=None, max_length=255)
    short_name: Optional[str] = Field(default=None, max_length=100)
    tagline: Optional[str] = Field(default=None, max_length=255)
    footer_text: Optional[str] = None
    support_email: Optional[str] = Field(default=None, max_length=255)
    support_phone: Optional[str] = Field(default=None, max_length=50)
    website_url: Optional[str] = Field(default=None, max_length=255)
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    legal_name: Optional[str] = Field(default=None, max_length=255)
    registration_no: Optional[str] = Field(default=None, max_length=100)
    document_footer_text: Optional[str] = None
    email_from_name: Optional[str] = Field(default=None, max_length=255)
    email_reply_to: Optional[str] = Field(default=None, max_length=255)

    @field_validator(
        "app_name",
        "short_name",
        "tagline",
        "footer_text",
        "support_email",
        "support_phone",
        "website_url",
        "legal_name",
        "registration_no",
        "document_footer_text",
        "email_from_name",
        "email_reply_to",
    )
    @classmethod
    def clean_text(cls, value: Optional[str]) -> Optional[str]:
        return _clean_text(value)

    @field_validator("secondary_color")
    @classmethod
    def validate_secondary_color(cls, value: Optional[str]) -> Optional[str]:
        return _validate_hex_color(value)

    @field_validator("primary_color")
    @classmethod
    def validate_primary_color(cls, value: Optional[str]) -> Optional[str]:
        value = _validate_hex_color(value)
        if value is not None and _contrast_against_white(value) < 4.5:
            raise ValueError(
                "primary_color must have a contrast ratio of at least 4.5 against white"
            )
        return value


class PlatformBrandingUpdate(BrandingFields):
    pass


class AdminCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: Optional[str] = Field(default=None, max_length=255)
    name: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=20)

    @field_validator("full_name", "name")
    @classmethod
    def clean_name(cls, value: Optional[str]) -> Optional[str]:
        return _clean_text(value)


class TenantCreate(BrandingFields):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=255)
    address: Optional[str] = None
    phone: Optional[str] = Field(default=None, max_length=20)
    email: Optional[str] = Field(default=None, max_length=255)
    status: str = Field(default="active", max_length=16)

    admin: Optional[AdminCreate] = None
    admin_email: Optional[EmailStr] = None
    admin_password: Optional[str] = Field(default=None, min_length=8)
    admin_full_name: Optional[str] = Field(default=None, max_length=255)
    admin_name: Optional[str] = Field(default=None, max_length=255)
    admin_phone: Optional[str] = Field(default=None, max_length=20)
    branding: Optional[BrandingFields] = None

    @field_validator("code")
    @classmethod
    def clean_code(cls, value: str) -> str:
        value = _clean_text(value) or ""
        if not value:
            raise ValueError("code is required")
        return value

    @field_validator("name", "address", "phone", "email", "status")
    @classmethod
    def clean_tenant_text(cls, value: Optional[str]) -> Optional[str]:
        return _clean_text(value)

    @field_validator("admin_full_name", "admin_name", "admin_phone")
    @classmethod
    def clean_admin_text(cls, value: Optional[str]) -> Optional[str]:
        return _clean_text(value)


class TenantUpdate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=255)
    address: Optional[str] = None
    phone: Optional[str] = Field(default=None, max_length=20)
    email: Optional[str] = Field(default=None, max_length=255)
    status: Optional[str] = Field(default=None, max_length=16)
    code: Optional[str] = None

    @field_validator("name", "address", "phone", "email", "status", "code")
    @classmethod
    def clean_text(cls, value: Optional[str]) -> Optional[str]:
        return _clean_text(value)


class DomainCreate(BaseModel):
    hostname: str = Field(min_length=1, max_length=253)

    @field_validator("hostname")
    @classmethod
    def clean_hostname(cls, value: str) -> str:
        return (_clean_text(value) or "").lower()


class DomainDelete(BaseModel):
    hostname: str = Field(min_length=1, max_length=253)

    @field_validator("hostname")
    @classmethod
    def clean_hostname(cls, value: str) -> str:
        return (_clean_text(value) or "").lower()


class BrandingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    hospital_id: str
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
    version: int


class DomainOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    hospital_id: str
    hostname: str
    verified: bool


class TenantSummary(BaseModel):
    id: str
    code: str
    name: str
    status: str
    app_name: Optional[str] = None
    short_name: Optional[str] = None
    user_count: int = 0


class TenantDetail(BaseModel):
    id: str
    code: str
    name: str
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    status: str
    is_active: bool
    branding: Optional[BrandingOut] = None
    domains: list[DomainOut] = []
    user_count: int = 0


class TenantOnboardOut(TenantDetail):
    admin_user_id: str
    admin_email: str


class AssetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    hospital_id: str
    kind: str
    content_type: str
    byte_size: int
    sha256: str
    width: Optional[int] = None
    height: Optional[int] = None
    url: Optional[str] = None
