from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

# Import all models so SQLAlchemy registers every table for autogenerate
from app.models.base import Base  # noqa: E402
from app.models import hospital, user, patient, patient_visit, doctor, doctor_schedule  # noqa: E402
from app.models import appointment_slot, appointment, consultation, e_prescription  # noqa: E402
from app.models import medicine, medicine_batch, supplier, purchase_order  # noqa: E402
from app.models import grn, dispensing, dispensing_item  # noqa: E402
from app.models import lab_test, lab_order, lab_sample  # noqa: E402
from app.models import bill, bill_item, payment  # noqa: E402
from app.models import ward, bed, admission, audit_log  # noqa: E402
from app.models import department  # noqa: E402
from app.models import hospital_branding, branding_asset, hospital_domain  # noqa: E402

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Database URL from environment — never hardcode credentials
config.set_main_option("sqlalchemy.url", os.getenv("DATABASE_URL", ""))

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
