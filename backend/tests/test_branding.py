"""Tests for the public white-label branding API and schema patching."""
import hashlib
import importlib
import os
import pkgutil

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("API_TITLE", "HMS API")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models as models_package
from app.api.routers import branding as branding_router
from app.db.base import Base
from app.db.ensure_schema import ensure_schema
from app.main import app
from app.models.branding_asset import BrandingAsset
from app.models.hospital import Hospital
from app.models.hospital_branding import HospitalBranding
from app.models.hospital_domain import HospitalDomain


def _import_all_models() -> None:
    for module_info in pkgutil.iter_modules(models_package.__path__):
        importlib.import_module(f"app.models.{module_info.name}")


_import_all_models()


@pytest.fixture()
def engine():
    engine = create_engine(
        "sqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture()
def session_factory(engine):
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def db(session_factory):
    session = session_factory()
    yield session
    session.close()


@pytest.fixture()
def client(session_factory):
    def override_get_db():
        session = session_factory()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[branding_router.get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def _hospital(
    db,
    hospital_id,
    code,
    name=None,
    is_default=False,
    status="active",
):
    hospital = Hospital(
        id=hospital_id,
        name=name or f"Hospital {code}",
        code=code,
        is_active=True,
        is_default=is_default,
        status=status,
    )
    db.add(hospital)
    db.commit()
    return hospital


def _branding(db, hospital, app_name="MediCare HMS", short_name="MediCare", **kwargs):
    branding = HospitalBranding(
        id=f"branding-{hospital.id}",
        hospital_id=hospital.id,
        app_name=app_name,
        short_name=short_name,
        footer_text=kwargs.pop("footer_text", "Main hospital campus"),
        primary_color=kwargs.pop("primary_color", None),
        secondary_color=kwargs.pop("secondary_color", None),
        version=kwargs.pop("version", 1),
        **kwargs,
    )
    db.add(branding)
    db.commit()
    return branding


def _asset(db, hospital, asset_id="asset-1", data=b"PNGDATA", content_type="image/png"):
    asset = BrandingAsset(
        id=asset_id,
        hospital_id=hospital.id,
        kind="logo",
        content_type=content_type,
        byte_size=len(data),
        sha256=hashlib.sha256(data).hexdigest(),
        data=data,
    )
    db.add(asset)
    db.commit()
    return asset


def test_default_fallback_returns_medicare_hms(client, db):
    hospital = _hospital(db, "h-mcgh", "MCGH", is_default=True)
    _branding(db, hospital)

    response = client.get("/public/branding")

    assert response.status_code == 200
    body = response.json()
    assert body["hospital_code"] == "MCGH"
    assert body["app_name"] == "MediCare HMS"
    assert body["short_name"] == "MediCare"
    assert body["footer_text"] == "Main hospital campus"
    assert body["version"] == 1
    assert body["primary_color"] is None
    assert body["logo_url"] is None


def test_code_lookup_is_case_insensitive(client, db):
    hospital = _hospital(db, "h-mcgh", "MCGH", is_default=True)
    _branding(db, hospital)

    response = client.get("/public/branding", params={"code": "mcgh"})

    assert response.status_code == 200
    assert response.json()["hospital_code"] == "MCGH"


def test_unknown_code_returns_404_even_with_default(client, db):
    hospital = _hospital(db, "h-mcgh", "MCGH", is_default=True)
    _branding(db, hospital)

    response = client.get("/public/branding", params={"code": "NOPE"})

    assert response.status_code == 404


def test_host_mapping_beats_code(client, db):
    first = _hospital(db, "h-first", "AAAA", is_default=True)
    _branding(db, first, app_name="First Hospital")
    second = _hospital(db, "h-second", "BBBB")
    _branding(db, second, app_name="Second Hospital")
    db.add(
        HospitalDomain(
            id="domain-1",
            hospital_id=first.id,
            hostname="portal.first.example",
            verified=False,
        )
    )
    db.commit()

    response = client.get(
        "/public/branding",
        params={"code": "BBBB", "host": "PORTAL.FIRST.EXAMPLE"},
    )

    assert response.status_code == 200
    assert response.json()["hospital_code"] == "AAAA"
    assert response.json()["app_name"] == "First Hospital"


def test_matching_etag_returns_304(client, db):
    hospital = _hospital(db, "h-mcgh", "MCGH", is_default=True)
    _branding(db, hospital)

    first = client.get("/public/branding")
    assert first.status_code == 200
    etag = first.headers["etag"]
    assert first.headers["cache-control"] == "public, max-age=300"

    second = client.get("/public/branding", headers={"If-None-Match": etag})

    assert second.status_code == 304
    assert second.headers["etag"] == etag
    assert second.headers["cache-control"] == "public, max-age=300"


def test_asset_endpoint_headers_and_body(client, db):
    hospital = _hospital(db, "h-mcgh", "MCGH", is_default=True)
    asset = _asset(db, hospital)
    _branding(db, hospital, logo_asset_id=asset.id)

    response = client.get(f"/public/branding/assets/{asset.id}")

    assert response.status_code == 200
    assert response.content == b"PNGDATA"
    assert response.headers["content-type"] == "image/png"
    assert response.headers["etag"] == f'"{asset.sha256}"'
    assert response.headers["cache-control"] == "public, max-age=31536000, immutable"
    assert response.headers["x-content-type-options"] == "nosniff"

    branding = client.get("/public/branding").json()
    assert branding["logo_url"] == f"/public/branding/assets/{asset.id}?v={asset.sha256[:8]}"


def test_ensure_schema_is_idempotent_on_sqlite():
    engine = create_engine(
        "sqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    with engine.begin() as connection:
        connection.exec_driver_sql(
            "CREATE TABLE hospitals ("
            "id VARCHAR(36) PRIMARY KEY, "
            "name VARCHAR(255) NOT NULL, "
            "code VARCHAR(20) NOT NULL UNIQUE)"
        )
        connection.exec_driver_sql(
            "INSERT INTO hospitals (id, name, code) VALUES ('h1', 'Legacy', 'LEG')"
        )

    ensure_schema(engine)
    ensure_schema(engine)

    columns = {column["name"] for column in inspect(engine).get_columns("hospitals")}
    assert {"is_default", "status"}.issubset(columns)

    with engine.connect() as connection:
        row = connection.exec_driver_sql(
            "SELECT is_default, status FROM hospitals WHERE id = 'h1'"
        ).one()
    assert row.status == "active"

    engine.dispose()
