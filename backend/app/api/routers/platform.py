import hashlib
import io
import re
import uuid
from typing import Optional

from fastapi import APIRouter, Body, Depends, File, Form, HTTPException, Query, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_super_admin
from app.core.security import get_password_hash
from app.models.branding_asset import BrandingAsset
from app.models.hospital import Hospital
from app.models.hospital_branding import HospitalBranding
from app.models.hospital_domain import HospitalDomain
from app.models.user import User
from app.schemas.platform import (
    AssetOut,
    BrandingFields,
    BrandingOut,
    DomainCreate,
    DomainDelete,
    DomainOut,
    PlatformBrandingUpdate,
    TenantCreate,
    TenantDetail,
    TenantOnboardOut,
    TenantSummary,
    TenantUpdate,
)

router = APIRouter()

ASSET_KINDS = {"logo", "logo_dark", "favicon", "login_art"}
ASSET_LIMITS = {
    "logo": 512 * 1024,
    "logo_dark": 512 * 1024,
    "favicon": 128 * 1024,
    "login_art": 1536 * 1024,
}
ASSET_FIELDS = {
    "logo": "logo_asset_id",
    "logo_dark": "logo_dark_asset_id",
    "favicon": "favicon_asset_id",
    "login_art": "login_art_asset_id",
}
ALLOWED_IMAGE_FORMATS = {"PNG", "JPEG", "WEBP"}
HOSTNAME_LABEL = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")


def _get_hospital(db: Session, tenant_id: str) -> Hospital:
    hospital = (
        db.query(Hospital)
        .filter(Hospital.id == tenant_id, Hospital.deleted_at.is_(None))
        .first()
    )
    if hospital is None:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return hospital


def _get_branding(db: Session, hospital_id: str) -> Optional[HospitalBranding]:
    return (
        db.query(HospitalBranding)
        .filter(HospitalBranding.hospital_id == hospital_id)
        .first()
    )


def _get_or_create_branding(db: Session, hospital: Hospital) -> HospitalBranding:
    branding = _get_branding(db, hospital.id)
    if branding is not None:
        return branding

    branding = HospitalBranding(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        app_name=hospital.name,
        short_name=(hospital.name or hospital.code)[:100],
        version=1,
    )
    db.add(branding)
    db.flush()
    return branding


def _user_count(db: Session, hospital_id: str) -> int:
    return (
        db.query(func.count(User.id))
        .filter(User.hospital_id == hospital_id, User.deleted_at.is_(None))
        .scalar()
        or 0
    )


def _tenant_detail(db: Session, hospital: Hospital) -> dict:
    branding = _get_branding(db, hospital.id)
    domains = (
        db.query(HospitalDomain)
        .filter(HospitalDomain.hospital_id == hospital.id)
        .order_by(HospitalDomain.created_at)
        .all()
    )
    return {
        "id": hospital.id,
        "code": hospital.code,
        "name": hospital.name,
        "address": hospital.address,
        "phone": hospital.phone,
        "email": hospital.email,
        "status": hospital.status or "active",
        "is_active": hospital.is_active,
        "branding": branding,
        "domains": domains,
        "user_count": _user_count(db, hospital.id),
    }


def _branding_values(payload: TenantCreate) -> dict:
    values: dict = {}
    if payload.branding is not None:
        values.update(payload.branding.model_dump(exclude_unset=True))
    for field in BrandingFields.model_fields:
        value = getattr(payload, field)
        if value is not None:
            values[field] = value
    return values


def _admin_values(payload: TenantCreate) -> tuple[str, str, str, Optional[str]]:
    if payload.admin is not None:
        email = str(payload.admin.email)
        password = payload.admin.password
        full_name = payload.admin.full_name or payload.admin.name
        phone = payload.admin.phone
    else:
        email = str(payload.admin_email) if payload.admin_email else None
        password = payload.admin_password
        full_name = payload.admin_full_name or payload.admin_name
        phone = payload.admin_phone

    if not email or not password or not full_name:
        raise HTTPException(
            status_code=400,
            detail="admin email, password and full name are required",
        )
    return email.strip().lower(), password, full_name.strip(), phone


def _normalise_hostname(raw: str) -> str:
    hostname = (raw or "").strip().lower().rstrip(".")
    if not hostname or len(hostname) > 253:
        raise HTTPException(status_code=400, detail="Invalid hostname")
    if any(character in hostname for character in "/:@?#\\ \t\r\n"):
        raise HTTPException(status_code=400, detail="Invalid hostname")
    labels = hostname.split(".")
    if len(labels) < 2:
        raise HTTPException(status_code=400, detail="Hostname must contain a dot")
    if any(not HOSTNAME_LABEL.match(label) for label in labels):
        raise HTTPException(status_code=400, detail="Invalid hostname")
    return hostname


def _magic_bytes_match(image_format: str, raw: bytes) -> bool:
    if image_format == "PNG":
        return raw.startswith(b"\x89PNG\r\n\x1a\n")
    if image_format == "JPEG":
        return raw.startswith(b"\xff\xd8\xff")
    if image_format == "WEBP":
        return len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    return False


def _reencode_image(raw: bytes, kind: str) -> tuple[bytes, str, int, int]:
    limit = ASSET_LIMITS[kind]
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(raw) > limit:
        raise HTTPException(
            status_code=400,
            detail=f"{kind} exceeds the {limit // 1024} KB size limit",
        )

    head = raw[:1024].lstrip().lower()
    if head.startswith(b"<svg") or b"<svg" in head or head.startswith(b"<?xml"):
        raise HTTPException(status_code=400, detail="SVG images are not allowed")

    try:
        image = Image.open(io.BytesIO(raw))
        image.load()
        image_format = (image.format or "").upper()
    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(status_code=400, detail="Invalid or unsupported image")

    if image_format not in ALLOWED_IMAGE_FORMATS:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPEG and WEBP images are allowed",
        )
    if not _magic_bytes_match(image_format, raw):
        raise HTTPException(status_code=400, detail="Image content does not match its format")

    image = ImageOps.exif_transpose(image)
    width, height = image.size
    if kind == "favicon":
        if width != height:
            raise HTTPException(status_code=400, detail="Favicon must be square")
        if width < 32:
            raise HTTPException(
                status_code=400,
                detail="Favicon must be at least 32x32 pixels",
            )

    output = io.BytesIO()
    if image_format == "PNG":
        if image.mode not in ("RGB", "RGBA", "L", "LA"):
            image = image.convert("RGBA")
        image.save(output, format="PNG", optimize=True)
        content_type = "image/png"
    elif image_format == "JPEG":
        if image.mode != "RGB":
            image = image.convert("RGB")
        image.save(output, format="JPEG", quality=90, optimize=True)
        content_type = "image/jpeg"
    else:
        if image.mode not in ("RGB", "RGBA"):
            image = image.convert("RGBA")
        image.save(output, format="WEBP", quality=90, method=6)
        content_type = "image/webp"

    encoded = output.getvalue()
    if len(encoded) > limit:
        raise HTTPException(
            status_code=400,
            detail=f"{kind} exceeds the {limit // 1024} KB size limit after processing",
        )
    return encoded, content_type, width, height


@router.get("/tenants", response_model=list[TenantSummary])
def list_tenants(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospitals = (
        db.query(Hospital)
        .filter(Hospital.deleted_at.is_(None))
        .order_by(Hospital.name)
        .all()
    )
    if not hospitals:
        return []

    hospital_ids = [hospital.id for hospital in hospitals]
    brandings = {
        branding.hospital_id: branding
        for branding in db.query(HospitalBranding)
        .filter(HospitalBranding.hospital_id.in_(hospital_ids))
        .all()
    }
    counts = dict(
        db.query(User.hospital_id, func.count(User.id))
        .filter(User.hospital_id.in_(hospital_ids), User.deleted_at.is_(None))
        .group_by(User.hospital_id)
        .all()
    )

    return [
        {
            "id": hospital.id,
            "code": hospital.code,
            "name": hospital.name,
            "status": hospital.status or "active",
            "app_name": brandings[hospital.id].app_name if hospital.id in brandings else None,
            "short_name": brandings[hospital.id].short_name if hospital.id in brandings else None,
            "user_count": counts.get(hospital.id, 0),
        }
        for hospital in hospitals
    ]


@router.post("/tenants", response_model=TenantOnboardOut)
def create_tenant(
    payload: TenantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    code = payload.code.strip()
    existing = (
        db.query(Hospital)
        .filter(func.lower(Hospital.code) == code.lower())
        .first()
    )
    if existing is not None:
        raise HTTPException(status_code=400, detail="Hospital code already exists")

    admin_email, admin_password, admin_full_name, admin_phone = _admin_values(payload)
    existing_user = (
        db.query(User).filter(func.lower(User.email) == admin_email).first()
    )
    if existing_user is not None:
        raise HTTPException(status_code=400, detail="Admin email already registered")

    branding_values = _branding_values(payload)
    app_name = branding_values.get("app_name") or payload.name
    short_name = branding_values.get("short_name") or payload.name[:100] or code
    branding_values["app_name"] = app_name
    branding_values["short_name"] = short_name

    hospital_id = str(uuid.uuid4())
    admin_user_id = str(uuid.uuid4())

    try:
        hospital = Hospital(
            id=hospital_id,
            name=payload.name,
            code=code,
            address=payload.address,
            phone=payload.phone,
            email=payload.email,
            is_active=True,
            status=payload.status or "active",
        )
        db.add(hospital)
        db.flush()

        branding = HospitalBranding(
            id=str(uuid.uuid4()),
            hospital_id=hospital_id,
            version=1,
            **branding_values,
        )
        db.add(branding)
        db.flush()

        admin = User(
            id=admin_user_id,
            hospital_id=hospital_id,
            email=admin_email,
            hashed_password=get_password_hash(admin_password),
            full_name=admin_full_name,
            role="admin",
            phone=admin_phone,
            is_active=True,
        )
        db.add(admin)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Tenant code or admin email already exists",
        )
    except Exception:
        db.rollback()
        raise

    db.refresh(hospital)
    result = _tenant_detail(db, hospital)
    result["admin_user_id"] = admin_user_id
    result["admin_email"] = admin_email
    return result


@router.get("/tenants/{tenant_id}", response_model=TenantDetail)
def get_tenant(
    tenant_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    return _tenant_detail(db, _get_hospital(db, tenant_id))


@router.patch("/tenants/{tenant_id}", response_model=TenantDetail)
def update_tenant(
    tenant_id: str,
    payload: TenantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)
    updates = payload.model_dump(exclude_unset=True)

    if "code" in updates:
        raise HTTPException(status_code=400, detail="Tenant code is immutable")

    for field in ("name", "address", "phone", "email", "status"):
        if field in updates:
            setattr(hospital, field, updates[field])

    db.commit()
    db.refresh(hospital)
    return _tenant_detail(db, hospital)


@router.put("/tenants/{tenant_id}/branding", response_model=BrandingOut)
def replace_branding(
    tenant_id: str,
    payload: PlatformBrandingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)

    try:
        branding = _get_or_create_branding(db, hospital)
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(branding, field, value)
        branding.version = (branding.version or 0) + 1
        branding.updated_by = current_user.id
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(branding)
    return branding


@router.post("/tenants/{tenant_id}/branding/assets", response_model=AssetOut)
async def upload_branding_asset(
    tenant_id: str,
    kind: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)
    kind = (kind or "").strip().lower()
    if kind not in ASSET_KINDS:
        raise HTTPException(status_code=400, detail="Invalid asset kind")

    limit = ASSET_LIMITS[kind]
    raw = await file.read(limit + 1)
    if len(raw) > limit:
        raise HTTPException(
            status_code=400,
            detail=f"{kind} exceeds the {limit // 1024} KB size limit",
        )
    encoded, content_type, width, height = _reencode_image(raw, kind)
    digest = hashlib.sha256(encoded).hexdigest()

    try:
        branding = _get_or_create_branding(db, hospital)
        asset = BrandingAsset(
            id=str(uuid.uuid4()),
            hospital_id=hospital.id,
            kind=kind,
            content_type=content_type,
            byte_size=len(encoded),
            sha256=digest,
            width=width,
            height=height,
            data=encoded,
        )
        db.add(asset)
        db.flush()
        setattr(branding, ASSET_FIELDS[kind], asset.id)
        branding.version = (branding.version or 0) + 1
        branding.updated_by = current_user.id
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(asset)
    return {
        "id": asset.id,
        "hospital_id": asset.hospital_id,
        "kind": asset.kind,
        "content_type": asset.content_type,
        "byte_size": asset.byte_size,
        "sha256": asset.sha256,
        "width": asset.width,
        "height": asset.height,
        "url": f"/public/branding/assets/{asset.id}?v={asset.sha256[:8]}",
    }


@router.delete("/tenants/{tenant_id}/branding/assets/{kind}")
def delete_branding_asset(
    tenant_id: str,
    kind: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)
    kind = (kind or "").strip().lower()
    if kind not in ASSET_KINDS:
        raise HTTPException(status_code=400, detail="Invalid asset kind")

    branding = _get_branding(db, hospital.id)
    if branding is None:
        raise HTTPException(status_code=404, detail="Branding not found")

    field = ASSET_FIELDS[kind]
    asset_id = getattr(branding, field)
    if not asset_id:
        raise HTTPException(status_code=404, detail="Asset not found")

    asset = (
        db.query(BrandingAsset)
        .filter(BrandingAsset.id == asset_id, BrandingAsset.hospital_id == hospital.id)
        .first()
    )

    try:
        setattr(branding, field, None)
        if asset is not None:
            db.delete(asset)
        branding.version = (branding.version or 0) + 1
        branding.updated_by = current_user.id
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "Asset cleared", "kind": kind, "version": branding.version}


@router.post("/tenants/{tenant_id}/domains", response_model=DomainOut)
def add_domain(
    tenant_id: str,
    payload: DomainCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)
    hostname = _normalise_hostname(payload.hostname)

    existing = (
        db.query(HospitalDomain)
        .filter(func.lower(HospitalDomain.hostname) == hostname)
        .first()
    )
    if existing is not None:
        raise HTTPException(status_code=400, detail="Domain already registered")

    domain = HospitalDomain(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        hostname=hostname,
        verified=False,
    )
    try:
        db.add(domain)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Domain already registered")
    except Exception:
        db.rollback()
        raise

    db.refresh(domain)
    return domain


@router.delete("/tenants/{tenant_id}/domains")
def delete_domain(
    tenant_id: str,
    payload: Optional[DomainDelete] = Body(default=None),
    hostname: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    hospital = _get_hospital(db, tenant_id)
    raw_hostname = payload.hostname if payload is not None else hostname
    if not raw_hostname:
        raise HTTPException(status_code=400, detail="hostname is required")
    hostname = _normalise_hostname(raw_hostname)

    domain = (
        db.query(HospitalDomain)
        .filter(
            HospitalDomain.hospital_id == hospital.id,
            func.lower(HospitalDomain.hostname) == hostname,
        )
        .first()
    )
    if domain is None:
        raise HTTPException(status_code=404, detail="Domain not found")

    db.delete(domain)
    db.commit()
    return {"message": "Domain removed", "hostname": hostname}
