"""Create (or promote) a platform super administrator.

Usage:
    PLATFORM_ADMIN_PASSWORD='...' python scripts/create_super_admin.py EMAIL NAME

The password is read from the PLATFORM_ADMIN_PASSWORD environment variable and
is never written to the database in plaintext or printed to the console.
"""
import argparse
import os
import sys
import uuid
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy import create_engine, func
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.db.base import Base
from app.db.ensure_schema import ensure_schema
from app.models.hospital import Hospital  # noqa: F401 - needed by create_all
from app.models.user import User


def create_super_admin(
    email: str,
    name: str,
    password: str,
    database_url: str | None = None,
) -> tuple[User, bool]:
    email = (email or "").strip().lower()
    name = (name or "").strip()
    if not email or "@" not in email:
        raise ValueError("A valid email address is required")
    if not name:
        raise ValueError("A name is required")
    if not password:
        raise ValueError("PLATFORM_ADMIN_PASSWORD must not be empty")

    engine = create_engine(database_url or settings.DATABASE_URL)
    Base.metadata.create_all(bind=engine)
    ensure_schema(engine)
    session = Session(engine)

    try:
        existing = (
            session.query(User)
            .filter(func.lower(User.email) == email)
            .first()
        )
        hashed_password = get_password_hash(password)

        if existing is not None:
            existing.role = "super_admin"
            existing.full_name = name
            existing.hospital_id = None
            existing.is_active = True
            existing.hashed_password = hashed_password
            session.commit()
            session.refresh(existing)
            return existing, False

        user = User(
            id=str(uuid.uuid4()),
            hospital_id=None,
            email=email,
            hashed_password=hashed_password,
            full_name=name,
            role="super_admin",
            is_active=True,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        return user, True
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
        engine.dispose()


def main() -> int:
    parser = argparse.ArgumentParser(description="Create a platform super administrator")
    parser.add_argument("email", help="Super administrator email address")
    parser.add_argument("name", help="Super administrator display name")
    args = parser.parse_args()

    password = os.environ.get("PLATFORM_ADMIN_PASSWORD")
    if not password:
        print("PLATFORM_ADMIN_PASSWORD environment variable is required", file=sys.stderr)
        return 2

    try:
        user, created = create_super_admin(args.email, args.name, password)
    except Exception as exc:  # noqa: BLE001 - CLI should report a concise error
        print(f"Could not create super administrator: {exc}", file=sys.stderr)
        return 1

    action = "Created" if created else "Updated"
    print(f"{action} super administrator: {user.email} ({user.id})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
