"""replace users.role with user_app_roles

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    op.create_table(
        "user_app_roles",
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("app", sa.String(), nullable=False),
        sa.Column("role", sa.String(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id", "app"),
    )
    op.execute(
        "INSERT INTO user_app_roles (user_id, app, role) "
        "SELECT id, 'timeline', role FROM users WHERE role <> 'member'"
    )
    op.drop_column("users", "role")


def downgrade() -> None:
    op.add_column(
        "users", sa.Column("role", sa.String(), server_default=sa.text("'member'"), nullable=False)
    )
    op.execute(
        "UPDATE users SET role = user_app_roles.role "
        "FROM user_app_roles WHERE user_app_roles.user_id = users.id "
        "AND user_app_roles.app = 'timeline'"
    )
    op.drop_table("user_app_roles")
