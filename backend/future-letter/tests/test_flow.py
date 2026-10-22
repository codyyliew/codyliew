import os
from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.api import EDIT_GRACE, app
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


def make_client(engine) -> TestClient:
    app.state.engine = engine
    return TestClient(app)


def payload(**overrides) -> dict[str, str]:
    letter = {
        "recipient": "me@example.com",
        "body": "hi",
        "deliver_at": (datetime.now(UTC) + timedelta(days=1)).isoformat(),
        "timezone": "UTC",
    }
    return letter | overrides


def age(engine, letter_id: str, by: timedelta) -> None:
    with Session(engine) as session, session.begin():
        letter = session.get(Letter, UUID(letter_id))
        letter.created_at -= by


def test_letter_is_editable_and_cancellable_within_grace(engine):
    client = make_client(engine)
    letter_id = client.post("/letters", json=payload()).json()["id"]
    assert client.put(f"/letters/{letter_id}", json=payload(body="fixed")).status_code == 200
    with Session(engine) as session:
        assert session.get(Letter, UUID(letter_id)).body == "fixed"
    assert client.delete(f"/letters/{letter_id}").status_code == 204
    assert statuses(engine) == []


def test_letter_is_sealed_after_grace(engine):
    client = make_client(engine)
    letter_id = client.post("/letters", json=payload()).json()["id"]
    age(engine, letter_id, EDIT_GRACE + timedelta(seconds=1))
    assert client.put(f"/letters/{letter_id}", json=payload(body="late")).status_code == 409
    assert client.delete(f"/letters/{letter_id}").status_code == 409
    assert statuses(engine) == ["pending"]


def test_queued_letter_is_sealed_within_grace(engine):
    client = make_client(engine)
    letter_id = client.post("/letters", json=payload()).json()["id"]
    with Session(engine) as session, session.begin():
        session.get(Letter, UUID(letter_id)).status = "queued"
    assert client.put(f"/letters/{letter_id}", json=payload()).status_code == 409
    assert client.delete(f"/letters/{letter_id}").status_code == 409


def test_unknown_letter_is_not_found(engine):
    client = make_client(engine)
    assert client.put(f"/letters/{uuid4()}", json=payload()).status_code == 404
    assert client.delete(f"/letters/{uuid4()}").status_code == 404
