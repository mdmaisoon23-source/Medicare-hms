"""Tests for the super-admin platform API."""
import hashlib
import importlib
import io
import os
import pkgutil
import uuid

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("API_TITLE", "HMS API")

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine, func
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.api.routers as routers_package
import app.models as models_package
from app.api import deps
from app.api.routers import platform as platform_module
from app.core.security import decode_access_token, get_password_hash
from app.db.base import Base
from app.main import app
from app.models.branding_asset import BrandingAsset
from app.models.hospital import Hospital
from app.models.hospital_branding import HospitalBranding
from app.models.hospital_domain import HospitalDomain
from app.models.user import User
from app.services.auth import create_token_for_user

NON_SUPER_ROLES = [
    "admin",
    "doctor",
    "receptionist",
    "nurse",
    "pharmacist",
    "lab_technician",
    "patient",
]
ROUTE_COUNT = 9
TEST_PASSWORD = "Password123!"
TEST_PASSWORD_HASH = get_password_hash(TEST_PASSWORD)


def _import_all_models() -> None:
    for module_info in pkgutil.iter_modules(models_package.__path__):
        importlib.import_module(f"app.models.{module_info.name}")


def _router_modules():
    modules = []
    for module_info in pkgutil.iter_modules(routers_package.__path__):
        module = importlib.import_module(f"app.api.routers.{module_info.name}")
        if hasattr(module, "get_db"):
            modules.append(module)
    return modules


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

    app.dependency_overrides[deps.get_db] = override_get_db
    for module in _router_modules():
        app.dependency_overrides[module.get_db] = override_get_db
    try:
        with TestClient(app, raise_server_exceptions=False) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def _make_user(db, role, hospital_id=None, email=None, password=TEST_PASSWORD):
    hashed_password = (
        TEST_PASSWORD_HASH if password == TEST_PASSWORD else get_password_hash(password)
    )
    user = User(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        email=email or f"{role}-{uuid.uuid4().hex[:8]}@example.com",
        hashed_password=hashed_password,
        full_name=f"{role.title()} User",
        role=role,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _headers(user):
    token = create_token_for_user(user).access_token
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def super_admin(db):
    return _make_user(db, "super_admin", hospital_id=None, email="root@example.com")


@pytest.fixture()
def tenant(db):
    hospital = Hospital(
        id=str(uuid.uuid4()),
        name="Seed Tenant",
        code="SEED",
        status="active",
        is_active=True,
    )
    db.add(hospital)
    db.commit()

    asset = BrandingAsset(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        kind="logo",
        content_type="image/png",
        byte_size=4,
        sha256=hashlib.sha256(b"seed").hexdigest(),
        width=1,
        height=1,
        data=b"seed",
    )
    db.add(asset)
    db.commit()

    branding = HospitalBranding(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        app_name="Seed App",
        short_name="Seed",
        version=1,
        logo_asset_id=asset.id,
    )
    db.add(branding)
    db.commit()

    domain = HospitalDomain(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        hostname="seed.example.com",
        verified=False,
    )
    db.add(domain)
    db.commit()
    db.refresh(hospital)
    return hospital


def _png_bytes(width=64, height=64, color=(17, 17, 17, 255)):
    output = io.BytesIO()
    Image.new("RGBA", (width, height), color).save(output, format="PNG")
    return output.getvalue()


def _route_cases(tenant):
    tenant_id = tenant.id
    return [
        ("GET", "/platform/tenants", {}),
        (
            "POST",
            "/platform/tenants",
            {
                "json": {
                    "code": f"MX{uuid.uuid4().hex[:8]}",
                    "name": "Matrix Tenant",
                    "admin_email": f"matrix-{uuid.uuid4().hex[:8]}@example.com",
                    "admin_password": "Password123!",
                    "admin_full_name": "Matrix Admin",
                }
            },
        ),
        ("GET", f"/platform/tenants/{tenant_id}", {}),
        ("PATCH", f"/platform/tenants/{tenant_id}", {"json": {"name": "Renamed Tenant"}}),
        (
            "PUT",
            f"/platform/tenants/{tenant_id}/branding",
            {
                "json": {
                    "app_name": "Matrix Brand",
                    "short_name": "Matrix",
                    "primary_color": "#111111",
                }
            },
        ),
        (
            "POST",
            f"/platform/tenants/{tenant_id}/branding/assets",
            {
                "data": {"kind": "logo"},
                "files": {"file": ("logo.png", _png_bytes(), "image/png")},
            },
        ),
        ("DELETE", f"/platform/tenants/{tenant_id}/branding/assets/logo", {}),
        (
            "POST",
            f"/platform/tenants/{tenant_id}/domains",
            {"json": {"hostname": f"matrix-{uuid.uuid4().hex[:8]}.example.com"}},
        ),
        (
            "DELETE",
            f"/platform/tenants/{tenant_id}/domains",
            {"json": {"hostname": "seed.example.com"}},
        ),
    ]


@pytest.mark.parametrize("case_index", range(ROUTE_COUNT))
def test_platform_authz_matrix(client, db, tenant, super_admin, case_index):
    non_super_users = {
        role: _make_user(db, role, hospital_id=tenant.id) for role in NON_SUPER_ROLES
    }
    method, path, kwargs = _route_cases(tenant)[case_index]

    anonymous = client.request(method, path, **kwargs)
    assert anonymous.status_code == 401, (method, path, anonymous.text)

    for role, user in non_super_users.items():
        response = client.request(method, path, headers=_headers(user), **kwargs)
        assert response.status_code == 403, (role, method, path, response.text)

    response = client.request(method, path, headers=_headers(super_admin), **kwargs)
    assert 200 <= response.status_code < 300, (method, path, response.text)


def test_jwt_carries_role_and_login_works(client, db, super_admin):
    token = create_token_for_user(super_admin)
    payload = decode_access_token(token.access_token)
    assert payload is not None
    assert payload["role"] == "super_admin"
    assert payload["hospital_id"] is None

    response = client.post(
        "/auth/login",
        json={"email": super_admin.email, "password": TEST_PASSWORD},
    )
    assert response.status_code == 200
    login_payload = decode_access_token(response.json()["access_token"])
    assert login_payload["role"] == "super_admin"


def test_atomic_onboarding_creates_hospital_branding_and_admin(client, db, super_admin, session_factory):
    payload = {
        "code": "ACME",
        "name": "Acme Hospital",
        "address": "1 Acme Way",
        "phone": "+1-555-0199",
        "email": "hello@acme.example",
        "app_name": "Acme HMS",
        "short_name": "Acme",
        "primary_color": "#111111",
        "admin": {
            "email": "owner@acme.example",
            "password": "Password123!",
            "full_name": "Acme Owner",
        },
    }

    response = client.post(
        "/platform/tenants", json=payload, headers=_headers(super_admin)
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["code"] == "ACME"
    assert body["branding"]["app_name"] == "Acme HMS"
    assert body["admin_email"] == "owner@acme.example"

    with session_factory() as session:
        hospital = session.query(Hospital).filter(Hospital.code == "ACME").one()
        branding = (
            session.query(HospitalBranding)
            .filter(HospitalBranding.hospital_id == hospital.id)
            .one()
        )
        admin = (
            session.query(User)
            .filter(func.lower(User.email) == "owner@acme.example")
            .one()
        )
        assert branding.version == 1
        assert admin.role == "admin"
        assert admin.hospital_id == hospital.id
        assert admin.id == body["admin_user_id"]


def test_onboarding_rejects_duplicate_code_case_insensitively(client, db, super_admin, session_factory):
    first = {
        "code": "DUPE",
        "name": "First",
        "admin_email": "first@dupe.example",
        "admin_password": "Password123!",
        "admin_full_name": "First Admin",
    }
    second = {
        "code": "dupe",
        "name": "Second",
        "admin_email": "second@dupe.example",
        "admin_password": "Password123!",
        "admin_full_name": "Second Admin",
    }

    assert client.post("/platform/tenants", json=first, headers=_headers(super_admin)).status_code == 200
    response = client.post("/platform/tenants", json=second, headers=_headers(super_admin))
    assert response.status_code == 400

    with session_factory() as session:
        assert session.query(Hospital).filter(func.lower(Hospital.code) == "dupe").count() == 1
        assert session.query(HospitalBranding).count() == 1
        assert session.query(User).filter(User.role == "admin").count() == 1


def test_onboarding_rolls_back_everything_on_failure(
    client, db, super_admin, session_factory, monkeypatch
):
    def explode(_password):
        raise RuntimeError("hashing failed")

    monkeypatch.setattr(platform_module, "get_password_hash", explode)

    payload = {
        "code": "ROLLBACK",
        "name": "Rollback Hospital",
        "admin_email": "rollback@example.com",
        "admin_password": "Password123!",
        "admin_full_name": "Rollback Admin",
    }
    response = client.post(
        "/platform/tenants", json=payload, headers=_headers(super_admin)
    )
    assert response.status_code >= 500

    with session_factory() as session:
        assert (
            session.query(Hospital)
            .filter(func.lower(Hospital.code) == "rollback")
            .first()
            is None
        )
        assert session.query(HospitalBranding).count() == 0
        assert (
            session.query(User)
            .filter(func.lower(User.email) == "rollback@example.com")
            .first()
            is None
        )
        assert session.query(Hospital).count() == 0


def test_patch_tenant_rejects_code_and_updates_fields(client, db, tenant, super_admin):
    response = client.patch(
        f"/platform/tenants/{tenant.id}",
        json={"code": "CHANGED"},
        headers=_headers(super_admin),
    )
    assert response.status_code == 400

    response = client.patch(
        f"/platform/tenants/{tenant.id}",
        json={"name": "Updated Name", "status": "suspended"},
        headers=_headers(super_admin),
    )
    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "Updated Name"
    assert body["status"] == "suspended"
    assert body["code"] == "SEED"


def test_branding_put_increments_version_and_validates_colors(client, db, tenant, super_admin):
    response = client.put(
        f"/platform/tenants/{tenant.id}/branding",
        json={"app_name": "New Brand", "short_name": "New", "primary_color": "#111111"},
        headers=_headers(super_admin),
    )
    assert response.status_code == 200
    assert response.json()["version"] == 2
    assert response.json()["app_name"] == "New Brand"

    detail = client.get(
        f"/platform/tenants/{tenant.id}", headers=_headers(super_admin)
    )
    assert detail.json()["branding"]["version"] == 2

    low_contrast = client.put(
        f"/platform/tenants/{tenant.id}/branding",
        json={"primary_color": "#FF0000"},
        headers=_headers(super_admin),
    )
    assert low_contrast.status_code == 422

    invalid_hex = client.put(
        f"/platform/tenants/{tenant.id}/branding",
        json={"primary_color": "black"},
        headers=_headers(super_admin),
    )
    assert invalid_hex.status_code == 422


def test_asset_upload_serves_public_branding_and_delete_clears_it(
    client, db, tenant, super_admin
):
    response = client.post(
        f"/platform/tenants/{tenant.id}/branding/assets",
        data={"kind": "logo"},
        files={"file": ("logo.png", _png_bytes(), "image/png")},
        headers=_headers(super_admin),
    )
    assert response.status_code == 200, response.text
    asset = response.json()
    assert asset["kind"] == "logo"
    assert asset["content_type"] == "image/png"
    assert asset["width"] == 64
    assert asset["height"] == 64

    public = client.get("/public/branding", params={"code": "SEED"})
    assert public.status_code == 200
    assert public.json()["logo_url"] == asset["url"]

    served = client.get(asset["url"].split("?")[0])
    assert served.status_code == 200
    assert served.headers["content-type"] == "image/png"

    deleted = client.delete(
        f"/platform/tenants/{tenant.id}/branding/assets/logo",
        headers=_headers(super_admin),
    )
    assert deleted.status_code == 200

    public = client.get("/public/branding", params={"code": "SEED"})
    assert public.json()["logo_url"] is None


@pytest.mark.parametrize(
    "filename,content,kind",
    [
        ("bad.svg", b'<svg xmlns="http://www.w3.org/2000/svg"></svg>', "logo"),
        ("bad.png", b"not an image", "logo"),
        ("huge.png", b"x" * (512 * 1024 + 1), "logo"),
        ("wide.png", _png_bytes(64, 32), "favicon"),
        ("tiny.png", _png_bytes(16, 16), "favicon"),
    ],
)
def test_asset_upload_rejects_invalid_files(
    client, db, tenant, super_admin, filename, content, kind
):
    response = client.post(
        f"/platform/tenants/{tenant.id}/branding/assets",
        data={"kind": kind},
        files={"file": (filename, content, "application/octet-stream")},
        headers=_headers(super_admin),
    )
    assert response.status_code == 400, response.text


def test_domains_normalise_reject_duplicates_and_delete(client, db, tenant, super_admin):
    response = client.post(
        f"/platform/tenants/{tenant.id}/domains",
        json={"hostname": "My.Example.COM."},
        headers=_headers(super_admin),
    )
    assert response.status_code == 200
    assert response.json()["hostname"] == "my.example.com"

    duplicate = client.post(
        f"/platform/tenants/{tenant.id}/domains",
        json={"hostname": "my.example.com"},
        headers=_headers(super_admin),
    )
    assert duplicate.status_code == 400

    for invalid in ("http://bad.example.com", "bad_host.example.com", "localhost"):
        response = client.post(
            f"/platform/tenants/{tenant.id}/domains",
            json={"hostname": invalid},
            headers=_headers(super_admin),
        )
        assert response.status_code == 400, invalid

    deleted = client.request(
        "DELETE",
        f"/platform/tenants/{tenant.id}/domains",
        json={"hostname": "MY.EXAMPLE.COM"},
        headers=_headers(super_admin),
    )
    assert deleted.status_code == 200

    detail = client.get(
        f"/platform/tenants/{tenant.id}", headers=_headers(super_admin)
    )
    assert [domain["hostname"] for domain in detail.json()["domains"]] == [
        "seed.example.com"
    ]
