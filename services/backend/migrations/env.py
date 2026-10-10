from alembic import context

from backend.db import make_engine
from backend.schema import Base

engine = make_engine()
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
