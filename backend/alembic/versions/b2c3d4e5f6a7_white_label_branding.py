"""white-label branding foundation

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-05 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b2c3d4e5f6a7'
down_revision: Union[str, None] = 'a1b2c3d4e5f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'hospitals',
        sa.Column('is_default', sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        'hospitals',
        sa.Column('status', sa.String(length=16), nullable=False, server_default=sa.text("'active'")),
    )

    op.create_table(
        'hospital_branding',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('hospital_id', sa.String(length=36), nullable=False),
        sa.Column('app_name', sa.String(length=255), nullable=False),
        sa.Column('short_name', sa.String(length=100), nullable=False),
        sa.Column('tagline', sa.String(length=255), nullable=True),
        sa.Column('footer_text', sa.Text(), nullable=True),
        sa.Column('support_email', sa.String(length=255), nullable=True),
        sa.Column('support_phone', sa.String(length=50), nullable=True),
        sa.Column('website_url', sa.String(length=255), nullable=True),
        sa.Column('primary_color', sa.CHAR(length=7), nullable=True),
        sa.Column('secondary_color', sa.CHAR(length=7), nullable=True),
        sa.Column('logo_asset_id', sa.String(length=36), nullable=True),
        sa.Column('logo_dark_asset_id', sa.String(length=36), nullable=True),
        sa.Column('favicon_asset_id', sa.String(length=36), nullable=True),
        sa.Column('login_art_asset_id', sa.String(length=36), nullable=True),
        sa.Column('legal_name', sa.String(length=255), nullable=True),
        sa.Column('registration_no', sa.String(length=100), nullable=True),
        sa.Column('document_footer_text', sa.Text(), nullable=True),
        sa.Column('email_from_name', sa.String(length=255), nullable=True),
        sa.Column('email_reply_to', sa.String(length=255), nullable=True),
        sa.Column('version', sa.Integer(), nullable=False, server_default=sa.text('1')),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column('updated_by', sa.String(length=36), nullable=True),
        sa.ForeignKeyConstraint(['hospital_id'], ['hospitals.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('hospital_id'),
    )
    op.create_index(
        op.f('ix_hospital_branding_hospital_id'),
        'hospital_branding',
        ['hospital_id'],
        unique=True,
    )

    op.create_table(
        'branding_assets',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('hospital_id', sa.String(length=36), nullable=False),
        sa.Column('kind', sa.String(length=20), nullable=False),
        sa.Column('content_type', sa.String(length=100), nullable=False),
        sa.Column('byte_size', sa.Integer(), nullable=False),
        sa.Column('sha256', sa.String(length=64), nullable=False),
        sa.Column('width', sa.Integer(), nullable=True),
        sa.Column('height', sa.Integer(), nullable=True),
        sa.Column('data', sa.LargeBinary(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "kind IN ('logo', 'logo_dark', 'favicon', 'login_art')",
            name='ck_branding_assets_kind',
        ),
        sa.ForeignKeyConstraint(['hospital_id'], ['hospitals.id'], ),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(
        op.f('ix_branding_assets_hospital_id'),
        'branding_assets',
        ['hospital_id'],
        unique=False,
    )

    op.create_table(
        'hospital_domains',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('hospital_id', sa.String(length=36), nullable=False),
        sa.Column('hostname', sa.String(length=255), nullable=False),
        sa.Column('verified', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['hospital_id'], ['hospitals.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('hostname'),
    )
    op.create_index(
        op.f('ix_hospital_domains_hospital_id'),
        'hospital_domains',
        ['hospital_id'],
        unique=False,
    )
    op.create_index(
        op.f('ix_hospital_domains_hostname'),
        'hospital_domains',
        ['hostname'],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index(op.f('ix_hospital_domains_hostname'), table_name='hospital_domains')
    op.drop_index(op.f('ix_hospital_domains_hospital_id'), table_name='hospital_domains')
    op.drop_table('hospital_domains')
    op.drop_index(op.f('ix_branding_assets_hospital_id'), table_name='branding_assets')
    op.drop_table('branding_assets')
    op.drop_index(op.f('ix_hospital_branding_hospital_id'), table_name='hospital_branding')
    op.drop_table('hospital_branding')
    op.drop_column('hospitals', 'status')
    op.drop_column('hospitals', 'is_default')
