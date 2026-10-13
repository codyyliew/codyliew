import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete
from sqlalchemy.orm import Session

from backend.api import create_app
from backend.auth import current_user
from backend.db import make_engine
from backend.migrate import main as migrate
from backend.models import UserOut
from backend.schema import TimelineEvent

pytestmark = pytest.mark.skipif("DATABASE_URL" not in os.environ, reason="needs Postgres")

TRUSTED_ORIGIN = "http://site.test"
USER_ID = "7f3c1f0e-9a57-4b8e-8d7b-0e7a3b0f2c11"
EVENT = {"year": 2026, "title": "Solo in China", "summary": "14 days"}


@pytest.fixture
def app(monkeypatch):
    monkeypatch.setenv("TRUSTED_ORIGIN", TRUSTED_ORIGIN)
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")
    migrate()
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(delete(TimelineEvent))
    engine.dispose()
    return create_app()


def client_as(app, role):
    app.dependency_overrides[current_user] = lambda: UserOut(
        id=USER_ID, email="a@example.com", roles={"timeline": role} if role else {}
    )
    return TestClient(app, base_url=TRUSTED_ORIGIN)


def test_timeline_requires_session(app):
    with TestClient(app, base_url=TRUSTED_ORIGIN) as client:
        assert client.get("/timeline").status_code == 401


def test_member_cannot_read(app):
    with client_as(app, "member") as client:
        assert client.get("/timeline").status_code == 403


def test_friend_reads_but_cannot_write(app):
    with client_as(app, "admin") as admin:
        created = admin.post("/timeline/events", json=EVENT).json()
    with client_as(app, "friend") as friend:
        assert friend.get("/timeline").status_code == 200
        assert friend.post("/timeline/events", json=EVENT).status_code == 403
        assert friend.put(f"/timeline/events/{created['id']}", json=EVENT).status_code == 403
        assert friend.delete(f"/timeline/events/{created['id']}").status_code == 403


def test_admin_crud_and_year_grouping(app):
    with client_as(app, "admin") as client:
        first = client.post("/timeline/events", json=EVENT)
        assert first.status_code == 201
        client.post("/timeline/events", json=EVENT | {"year": 2024, "title": "Earlier"})
        client.post("/timeline/events", json=EVENT | {"title": "Yubeng"})
        years = client.get("/timeline").json()
        assert [entry["year"] for entry in years] == [2026, 2024]
        assert [event["title"] for event in years[0]["events"]] == ["Solo in China", "Yubeng"]
        event_id = first.json()["id"]
        updated = client.put(f"/timeline/events/{event_id}", json=EVENT | {"title": "Renamed"})
        assert updated.json()["title"] == "Renamed"
        assert client.delete(f"/timeline/events/{event_id}").status_code == 204
        assert client.delete(f"/timeline/events/{event_id}").status_code == 404


def test_writes_reject_untrusted_origin(app):
    with client_as(app, "admin") as client:
        response = client.post(
            "/timeline/events", json=EVENT, headers={"origin": "http://evil.test"}
        )
    assert response.status_code == 403


def test_write_validates_payload(app):
    with client_as(app, "admin") as client:
        assert client.post("/timeline/events", json=EVENT | {"title": ""}).status_code == 422
