"""add letter owner

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.add_column("letters", sa.Column("owner_id", sa.Uuid(), nullable=True))
    op.create_index("letters_owner_idx", "letters", ["owner_id", "created_at"])


def downgrade() -> None:
    op.drop_index("letters_owner_idx", table_name="letters")
    op.drop_column("letters", "owner_id")
