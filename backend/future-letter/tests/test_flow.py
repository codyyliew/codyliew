import os
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.db import make_engine
from backend.migrate import main as migrate
from backend.scheduler import enqueue_due
from backend.schema import Letter
from backend.worker import process_one

pytestmark = pytest.mark.skipif("DATABASE_URL" not in os.environ, reason="needs Postgres")


@pytest.fixture
def engine():
    migrate()
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(delete(Letter))
    yield engine
    engine.dispose()


def insert(engine, offset: timedelta) -> None:
    with Session(engine) as session, session.begin():
        session.add(
            Letter(
                recipient="me@example.com",
                body="hi",
                deliver_at=datetime.now(UTC) + offset,
                timezone="UTC",
            )
        )


def statuses(engine) -> list[str]:
    with Session(engine) as session:
        return list(session.scalars(select(Letter.status).order_by(Letter.deliver_at)))


def test_due_letter_flows_to_sent(engine):
    insert(engine, timedelta(minutes=-1))
    insert(engine, timedelta(days=1))
    assert enqueue_due(engine, 100) == 1
    assert statuses(engine) == ["queued", "pending"]
    assert process_one(engine, 5) is True
    assert process_one(engine, 5) is False
    assert statuses(engine) == ["sent", "pending"]
