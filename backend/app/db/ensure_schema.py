"""Lightweight, additive schema synchronisation for deployments.

The Render start command only runs ``scripts/seed.py`` (which calls
``Base.metadata.create_all``); it does not run Alembic. ``create_all`` creates
missing tables but never adds columns to existing tables. This module adds the
handful of columns introduced after the original schema so that existing live
databases keep working without any data loss.

Every operation is additive and idempotent: columns are only added when the
inspector reports them missing, and nothing is ever dropped.
"""
from sqlalchemy import inspect
from sqlalchemy.engine import Engine


def ensure_schema(engine: Engine) -> None:
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    statements: list[str] = []

    if "hospitals" in tables:
        columns = {column["name"] for column in inspector.get_columns("hospitals")}
        if "is_default" not in columns:
            bool_default = "false" if engine.dialect.name == "postgresql" else "0"
            statements.append(
                f"ALTER TABLE hospitals ADD COLUMN is_default BOOLEAN DEFAULT {bool_default}"
            )
        if "status" not in columns:
            statements.append(
                "ALTER TABLE hospitals ADD COLUMN status VARCHAR(16) DEFAULT 'active'"
            )

    # Super administrators are platform-level accounts and therefore may have no
    # tenant. Relaxing NOT NULL is safe and idempotent; SQLite cannot alter a
    # column in place, but tests build fresh schemas from the model instead.
    if "users" in tables:
        user_columns = {
            column["name"]: column for column in inspector.get_columns("users")
        }
        hospital_id_column = user_columns.get("hospital_id")
        if (
            hospital_id_column is not None
            and not hospital_id_column.get("nullable", True)
            and engine.dialect.name == "postgresql"
        ):
            statements.append(
                "ALTER TABLE users ALTER COLUMN hospital_id DROP NOT NULL"
            )

    if not statements:
        return

    with engine.begin() as connection:
        for statement in statements:
            connection.exec_driver_sql(statement)
