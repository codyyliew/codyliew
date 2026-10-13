"""add users.role

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.add_column(
        "users", sa.Column("role", sa.String(), server_default=sa.text("'member'"), nullable=False)
    )


def downgrade() -> None:
    op.drop_column("users", "role")
