import os
from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.api import EDIT_GRACE, create_app
from backend.auth import current_user
from backend.db import make_engine
from backend.migrate import main as migrate
from backend.models import CurrentUser
from backend.scheduler import enqueue_due
from backend.schema import Letter
from backend.worker import Outcome, deliver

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
                subject="For later",
                body="hi",
                deliver_at=datetime.now(UTC) + offset,
                timezone="UTC",
            )
        )


def statuses(engine) -> list[str]:
    with Session(engine) as session:
        return list(session.scalars(select(Letter.status).order_by(Letter.deliver_at)))


def queue_due(engine) -> list[UUID]:
    published: list[UUID] = []
    enqueue_due(engine, 100, published.extend)
    return published


def test_due_letter_is_published_then_sent(engine):
    insert(engine, timedelta(minutes=-1))
    insert(engine, timedelta(days=1))
    published = queue_due(engine)
    assert len(published) == 1
    assert statuses(engine) == ["queued", "pending"]
    sent: list[tuple[str, str, str]] = []

    def record(recipient: str, subject: str, body: str) -> None:
        sent.append((recipient, subject, body))

    assert deliver(engine, published[0], 5, record, [].append) is Outcome.SENT
    assert statuses(engine) == ["sent", "pending"]
    assert sent == [("me@example.com", "For later", "hi")]


def test_failed_publish_leaves_letter_pending(engine):
    insert(engine, timedelta(minutes=-1))

    def refuse(letter_ids: list[UUID]) -> None:
        raise ConnectionRefusedError

    with pytest.raises(ConnectionRefusedError):
        enqueue_due(engine, 100, refuse)
    assert statuses(engine) == ["pending"]


def test_redelivered_letter_is_skipped(engine):
    insert(engine, timedelta(minutes=-1))
    [letter_id] = queue_due(engine)
    sent: list[str] = []

    def record(recipient: str, subject: str, body: str) -> None:
        sent.append(recipient)

    assert deliver(engine, letter_id, 5, record, [].append) is Outcome.SENT
    assert deliver(engine, letter_id, 5, record, [].append) is Outcome.SKIPPED
    assert deliver(engine, uuid4(), 5, record, [].append) is Outcome.SKIPPED
    assert sent == ["me@example.com"]


def test_failed_send_retries_then_fails(engine):
    insert(engine, timedelta(minutes=-1))
    [letter_id] = queue_due(engine)
    retries: list[int] = []

    def refuse(recipient: str, subject: str, body: str) -> None:
        raise ConnectionRefusedError

    assert deliver(engine, letter_id, 3, refuse, retries.append) is Outcome.RETRY
    assert deliver(engine, letter_id, 3, refuse, retries.append) is Outcome.RETRY
    assert statuses(engine) == ["queued"]
    assert deliver(engine, letter_id, 3, refuse, retries.append) is Outcome.FAILED
    assert statuses(engine) == ["failed"]
    assert retries == [1, 2]


OWNER = CurrentUser(id=uuid4())
STRANGER = CurrentUser(id=uuid4())


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")


def make_client(engine, user: CurrentUser | None = OWNER) -> TestClient:
    app = create_app()
    app.state.engine = engine
    if user is not None:
        app.dependency_overrides[current_user] = lambda: user
    return TestClient(app)


def payload(**overrides) -> dict[str, str]:
    letter = {
        "recipient": "me@example.com",
        "subject": "For later",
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
    fixed = payload(subject="Renamed", body="fixed")
    assert client.put(f"/letters/{letter_id}", json=fixed).status_code == 200
    with Session(engine) as session:
        letter = session.get(Letter, UUID(letter_id))
        assert (letter.subject, letter.body) == ("Renamed", "fixed")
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


def test_create_requires_login(engine):
    assert make_client(engine, user=None).post("/letters", json=payload()).status_code == 401
    assert statuses(engine) == []


def test_create_rejects_untrusted_origin(engine):
    client = make_client(engine)
    response = client.post("/letters", json=payload(), headers={"origin": "http://evil.test"})
    assert response.status_code == 403
    assert statuses(engine) == []


def test_list_returns_only_own_letters_newest_first(engine):
    owner = make_client(engine)
    first = owner.post("/letters", json=payload(body="first")).json()["id"]
    second = owner.post("/letters", json=payload(body="second")).json()["id"]
    make_client(engine, STRANGER).post("/letters", json=payload(body="theirs"))
    letters = owner.get("/letters").json()
    assert [letter["id"] for letter in letters] == [second, first]
    assert letters[0]["status"] == "pending"
    assert letters[0]["subject"] == "For later"
    created_at = datetime.fromisoformat(letters[0]["created_at"])
    assert datetime.fromisoformat(letters[0]["editable_until"]) == created_at + EDIT_GRACE


def test_list_requires_login(engine):
    assert make_client(engine, user=None).get("/letters").status_code == 401


def test_update_rejects_untrusted_origin(engine):
    client = make_client(engine)
    letter_id = client.post("/letters", json=payload()).json()["id"]
    response = client.put(
        f"/letters/{letter_id}", json=payload(body="forged"), headers={"origin": "http://evil.test"}
    )
    assert response.status_code == 403
    with Session(engine) as session:
        assert session.get(Letter, UUID(letter_id)).body == "hi"


def test_cancel_rejects_untrusted_origin(engine):
    client = make_client(engine)
    letter_id = client.post("/letters", json=payload()).json()["id"]
    response = client.delete(f"/letters/{letter_id}", headers={"origin": "http://evil.test"})
    assert response.status_code == 403
    assert statuses(engine) == ["pending"]


def test_edit_and_cancel_accept_trusted_origin(engine):
    client = make_client(engine)
    trusted = {"origin": "http://site.test"}
    letter_id = client.post("/letters", json=payload(), headers=trusted).json()["id"]
    assert client.put(f"/letters/{letter_id}", json=payload(), headers=trusted).status_code == 200
    assert client.delete(f"/letters/{letter_id}", headers=trusted).status_code == 204
