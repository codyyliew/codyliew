"""add letter subject

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    op.add_column(
        "letters",
        sa.Column(
            "subject",
            sa.String(),
            nullable=False,
            server_default="A letter from your past self",
        ),
    )
    op.alter_column("letters", "subject", server_default=None)


def downgrade() -> None:
    op.drop_column("letters", "subject")
