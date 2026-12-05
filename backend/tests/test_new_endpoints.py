"""Tests for the departments, audit log, and patient status endpoints.

Every router module defines its own ``get_db`` dependency, so each one is
overridden to point at an isolated in-memory SQLite database.
"""
import importlib
import os
import pkgutil
from datetime import date, datetime

# Settings are validated at import time; provide safe test values before
# importing the application package.
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.api.routers as routers_package
import app.models as models_package
from app.db.base import Base
from app.main import app
from app.models.admission import Admission
from app.models.appointment import Appointment
from app.models.audit_log import AuditLog
from app.models.department import Department
from app.models.doctor import Doctor
from app.models.hospital import Hospital
from app.models.patient import Patient
from app.models.user import User

HOSPITAL_ID = "hospital-1"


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
    session.add(
        Hospital(
            id=HOSPITAL_ID,
            name="Test Hospital",
            code="TH001",
            is_active=True,
        )
    )
    session.commit()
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

    for module in _router_modules():
        app.dependency_overrides[module.get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def _create_user(db, user_id="user-1", email="doctor@test.com"):
    user = User(
        id=user_id,
        hospital_id=HOSPITAL_ID,
        email=email,
        hashed_password="hashed",
        full_name="Dr. Test",
        role="doctor",
    )
    db.add(user)
    db.commit()
    return user


def _create_doctor(db, department="Cardiology"):
    user = _create_user(db)
    doctor = Doctor(
        id="doctor-1",
        user_id=user.id,
        hospital_id=HOSPITAL_ID,
        department=department,
    )
    db.add(doctor)
    db.commit()
    return doctor


def test_departments_crud_and_doctor_count(client, db):
    response = client.get("/departments/")
    assert response.status_code == 200
    assert response.json() == []

    response = client.post("/departments/", json={"name": "Cardiology"})
    assert response.status_code in (200, 201)
    created = response.json()
    assert created["name"] == "Cardiology"
    assert created["doctor_count"] == 0

    # Exact and case-insensitive duplicates are rejected.
    assert client.post("/departments/", json={"name": "Cardiology"}).status_code == 400
    assert client.post("/departments/", json={"name": "cardiology"}).status_code == 400

    response = client.get("/departments/")
    assert response.status_code == 200
    departments = response.json()
    assert isinstance(departments, list)
    assert len(departments) == 1
    assert departments[0]["name"] == "Cardiology"
    assert departments[0]["doctor_count"] == 0

    _create_doctor(db, department="Cardiology")

    response = client.get("/departments/")
    assert response.status_code == 200
    departments = response.json()
    assert departments[0]["doctor_count"] == 1


def test_audit_logs_are_newest_first_and_record_patient_create(client, db):
    older = AuditLog(
        id="log-older",
        hospital_id=HOSPITAL_ID,
        action="update",
        entity_type="patient",
        entity_id="some-patient",
        created_at=datetime(2020, 1, 1, 0, 0, 0),
    )
    newer = AuditLog(
        id="log-newer",
        hospital_id=HOSPITAL_ID,
        action="update",
        entity_type="patient",
        entity_id="some-patient",
        created_at=datetime(2021, 1, 1, 0, 0, 0),
    )
    db.add_all([older, newer])
    db.commit()

    response = client.get("/audit/logs/")
    assert response.status_code == 200
    logs = response.json()
    assert isinstance(logs, list)
    assert [log["id"] for log in logs] == ["log-newer", "log-older"]

    response = client.post(
        "/patients/",
        json={"first_name": "Jane", "last_name": "Doe"},
    )
    assert response.status_code == 200
    patient_id = response.json()["id"]

    response = client.get("/audit/logs/")
    assert response.status_code == 200
    logs = response.json()
    assert isinstance(logs, list)
    assert logs[0]["entity_id"] == patient_id
    assert logs[0]["action"] == "create"
    assert logs[0]["entity_type"] == "patient"

    created_at_values = [log["created_at"] for log in logs]
    assert created_at_values == sorted(created_at_values, reverse=True)


def test_patient_status_transitions(client, db):
    response = client.post(
        "/patients/",
        json={"first_name": "John", "last_name": "Smith"},
    )
    assert response.status_code == 200
    patient_id = response.json()["id"]
    assert response.json()["status"] == "registered"

    response = client.get("/patients/")
    assert response.status_code == 200
    body = response.json()
    assert "patients" in body
    patients = body["patients"]
    assert len(patients) == 1
    assert patients[0]["id"] == patient_id
    assert patients[0]["status"] == "registered"

    admission = Admission(
        id="admission-1",
        hospital_id=HOSPITAL_ID,
        patient_id=patient_id,
        admission_date=datetime(2026, 1, 1, 10, 0, 0),
        status="admitted",
    )
    db.add(admission)
    db.commit()

    response = client.get("/patients/")
    assert response.status_code == 200
    assert response.json()["patients"][0]["status"] == "admitted"

    # A discharged admission no longer counts as admitted, so a subsequent
    # appointment makes the patient an outpatient.
    admission.status = "discharged"
    db.commit()

    doctor = _create_doctor(db, department="General Medicine")
    appointment = Appointment(
        id="appointment-1",
        hospital_id=HOSPITAL_ID,
        patient_id=patient_id,
        doctor_id=doctor.id,
        appointment_date=date(2026, 1, 2),
        status="scheduled",
    )
    db.add(appointment)
    db.commit()

    response = client.get("/patients/")
    assert response.status_code == 200
    assert response.json()["patients"][0]["status"] == "outpatient"


def test_patch_user_updates_name_and_email(client, db):
    _create_user(db, user_id="user-1", email="doctor@test.com")

    response = client.patch(
        "/users/user-1",
        json={"full_name": "Dr. Updated", "email": "updated@test.com"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["full_name"] == "Dr. Updated"
    assert body["email"] == "updated@test.com"
    assert body["role"] == "doctor"


def test_patch_user_rejects_duplicate_email(client, db):
    _create_user(db, user_id="user-1", email="doctor@test.com")
    _create_user(db, user_id="user-2", email="other@test.com")

    response = client.patch("/users/user-1", json={"email": "other@test.com"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


def test_patch_user_rejects_invalid_role(client, db):
    _create_user(db, user_id="user-1", email="doctor@test.com")

    response = client.patch("/users/user-1", json={"role": "superadmin"})
    assert response.status_code == 400


def test_patch_user_unknown_id_returns_404(client, db):
    response = client.patch("/users/does-not-exist", json={"full_name": "Nobody"})
    assert response.status_code == 404


def test_patch_user_ignores_extra_fields(client, db):
    _create_user(db, user_id="user-1", email="doctor@test.com")

    response = client.patch(
        "/users/user-1",
        json={"full_name": "Dr. Extra", "organization_id": "org-123"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["full_name"] == "Dr. Extra"
    assert "organization_id" not in body
