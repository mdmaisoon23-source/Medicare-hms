"""Pytest tests for authentication module."""
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.base import Base
from app.db.session import engine
from app.models.hospital import Hospital
from app.models.user import User
from app.services.auth import register_user, authenticate_user, create_token_for_user, get_user_out
from app.schemas.auth import UserRegister
from app.core.security import get_password_hash

SQLALCHEMY_DATABASE_URL = "postgresql+psycopg2://medicare:medicare@localhost:5432/medicare_hms_test"

engine_test = create_engine(SQLALCHEMY_DATABASE_URL)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)


@pytest.fixture(scope="module")
def db():
    Base.metadata.create_all(bind=engine_test)
    db = TestingSessionLocal()
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine_test)


def test_register_and_login(db):
    # Create a hospital first
    hospital = Hospital(id="h1", name="Test Hospital", code="TH001")
    db.add(hospital)
    db.commit()

    # Register a user
    user_in = UserRegister(
        email="doctor@test.com",
        password="SecurePass123!",
        full_name="Dr. Test",
        role="doctor",
    )
    user = register_user(db, user_in)
    assert user.email == "doctor@test.com"
    assert user.role == "doctor"
    assert user.full_name == "Dr. Test"

    # Authenticate
    auth_user = authenticate_user(db, "doctor@test.com", "SecurePass123!")
    assert auth_user is not None
    assert auth_user.id == user.id

    # Wrong password
    wrong = authenticate_user(db, "doctor@test.com", "WrongPassword123!")
    assert wrong is None

    # Create token
    token = create_token_for_user(user)
    assert token.access_token
    assert token.token_type == "bearer"


def test_register_duplicate_email(db):
    user_in = UserRegister(
        email="doctor@test.com",
        password="SecurePass123!",
        full_name="Dr. Test",
        role="doctor",
    )
    try:
        register_user(db, user_in)
        assert False, "Should have raised ValueError"
    except ValueError as e:
        assert "already registered" in str(e)


def test_password_hashing():
    hashed = get_password_hash("SecurePass123!")
    assert hashed != "SecurePass123!"
    from app.core.security import verify_password
    assert verify_password("SecurePass123!", hashed) is True
    assert verify_password("WrongPassword", hashed) is False
