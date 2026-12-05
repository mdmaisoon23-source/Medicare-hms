import hashlib
import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.branding_asset import BrandingAsset
from app.models.hospital import Hospital
from app.models.hospital_branding import HospitalBranding
from app.models.hospital_domain import HospitalDomain

router = APIRouter()

BRANDING_CACHE_CONTROL = "public, max-age=300"
ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _is_suspended(hospital: Hospital) -> bool:
    return (hospital.status or "").lower() == "suspended"


def _resolve_by_host(db: Session, host: str) -> Optional[Hospital]:
    hostname = host.strip().lower()
    if not hostname:
        return None
    domain = (
        db.query(HospitalDomain)
        .filter(func.lower(HospitalDomain.hostname) == hostname)
        .first()
    )
    if not domain:
        return None
    hospital = (
        db.query(Hospital)
        .filter(
            Hospital.id == domain.hospital_id,
            Hospital.deleted_at.is_(None),
        )
        .first()
    )
    return hospital


def _resolve_by_code(db: Session, code: str) -> Optional[Hospital]:
    return (
        db.query(Hospital)
        .filter(
            func.lower(Hospital.code) == code.strip().lower(),
            Hospital.deleted_at.is_(None),
        )
        .first()
    )


def _resolve_default(db: Session) -> Optional[Hospital]:
    return (
        db.query(Hospital)
        .filter(
            Hospital.is_default.is_(True),
            Hospital.deleted_at.is_(None),
        )
        .first()
    )


def _asset_url(db: Session, asset_id: Optional[str]) -> Optional[str]:
    if not asset_id:
        return None
    asset = db.query(BrandingAsset).filter(BrandingAsset.id == asset_id).first()
    if not asset:
        return None
    version = (asset.sha256 or "")[:8]
    return f"/public/branding/assets/{asset.id}?v={version}"


def _etag_matches(if_none_match: Optional[str], etag: str) -> bool:
    if not if_none_match:
        return False
    candidates = {part.strip() for part in if_none_match.split(",")}
    return etag in candidates or f"W/{etag}" in candidates


def _header_headers(etag: str) -> dict[str, str]:
    return {"ETag": etag, "Cache-Control": BRANDING_CACHE_CONTROL}


@router.get("/public/branding")
def get_public_branding(
    request: Request,
    code: Optional[str] = None,
    host: Optional[str] = None,
    db: Session = Depends(get_db),
):
    hospital: Optional[Hospital] = None

    if host:
        hospital = _resolve_by_host(db, host)
        if hospital is not None and _is_suspended(hospital):
            raise HTTPException(status_code=404, detail="Hospital not found")

    if hospital is None and code:
        hospital = _resolve_by_code(db, code)
        if hospital is None or _is_suspended(hospital):
            raise HTTPException(status_code=404, detail="Hospital not found")

    if hospital is None:
        hospital = _resolve_default(db)

    if hospital is None or _is_suspended(hospital):
        raise HTTPException(status_code=404, detail="Hospital not found")

    branding = (
        db.query(HospitalBranding)
        .filter(HospitalBranding.hospital_id == hospital.id)
        .first()
    )

    if branding is not None:
        payload = {
            "hospital_code": hospital.code,
            "version": branding.version,
            "app_name": branding.app_name,
            "short_name": branding.short_name,
            "tagline": branding.tagline,
            "footer_text": branding.footer_text,
            "support_email": branding.support_email,
            "support_phone": branding.support_phone,
            "primary_color": branding.primary_color,
            "secondary_color": branding.secondary_color,
            "logo_url": _asset_url(db, branding.logo_asset_id),
            "logo_dark_url": _asset_url(db, branding.logo_dark_asset_id),
            "favicon_url": _asset_url(db, branding.favicon_asset_id),
            "login_art_url": _asset_url(db, branding.login_art_asset_id),
        }
    else:
        payload = {
            "hospital_code": hospital.code,
            "version": 0,
            "app_name": hospital.name,
            "short_name": hospital.name,
            "tagline": None,
            "footer_text": None,
            "support_email": hospital.email,
            "support_phone": hospital.phone,
            "primary_color": None,
            "secondary_color": None,
            "logo_url": None,
            "logo_dark_url": None,
            "favicon_url": None,
            "login_art_url": None,
        }

    serialized = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    etag = f'"{hashlib.sha256(serialized.encode("utf-8")).hexdigest()}"'

    if _etag_matches(request.headers.get("if-none-match"), etag):
        return Response(status_code=304, headers=_header_headers(etag))

    return JSONResponse(content=payload, headers=_header_headers(etag))


@router.get("/public/branding/assets/{asset_id}")
def get_branding_asset(
    asset_id: str,
    request: Request,
    db: Session = Depends(get_db),
):
    asset = db.query(BrandingAsset).filter(BrandingAsset.id == asset_id).first()
    if asset is None:
        raise HTTPException(status_code=404, detail="Asset not found")

    etag = f'"{asset.sha256}"'
    headers = {
        "ETag": etag,
        "Cache-Control": ASSET_CACHE_CONTROL,
        "X-Content-Type-Options": "nosniff",
    }

    if _etag_matches(request.headers.get("if-none-match"), etag):
        return Response(status_code=304, headers=headers)

    return Response(
        content=asset.data,
        media_type=asset.content_type,
        headers=headers,
    )
