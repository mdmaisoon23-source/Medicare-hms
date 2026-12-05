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

    if "hospitals" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("hospitals")}

    additions: list[str] = []
    if "is_default" not in columns:
        bool_default = "false" if engine.dialect.name == "postgresql" else "0"
        additions.append(
            f"ALTER TABLE hospitals ADD COLUMN is_default BOOLEAN DEFAULT {bool_default}"
        )
    if "status" not in columns:
        additions.append(
            "ALTER TABLE hospitals ADD COLUMN status VARCHAR(16) DEFAULT 'active'"
        )

    if not additions:
        return

    with engine.begin() as connection:
        for statement in additions:
            connection.exec_driver_sql(statement)
