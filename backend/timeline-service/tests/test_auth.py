import httpx
import pytest
from fastapi import HTTPException
from starlette.requests import Request

from backend.auth import current_user, require_admin, require_viewer
from backend.models import UserOut

USER_ID = "7f3c1f0e-9a57-4b8e-8d7b-0e7a3b0f2c11"


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")


def make_request(cookie: str | None) -> Request:
    headers = [] if cookie is None else [(b"cookie", cookie.encode())]
    return Request({"type": "http", "headers": headers})


def fake_get(status_code: int, body: dict | None = None):
    def get(url, headers, timeout):
        assert url == "http://auth.test/auth/me"
        assert headers == {"cookie": "session=abc"}
        return httpx.Response(status_code, json=body or {})

    return get


def test_current_user_requires_cookie():
    with pytest.raises(HTTPException) as error:
        current_user(make_request(None))
    assert error.value.status_code == 401


def test_current_user_rejects_invalid_session(monkeypatch):
    monkeypatch.setattr(httpx, "get", fake_get(401))
    with pytest.raises(HTTPException) as error:
        current_user(make_request("session=abc"))
    assert error.value.status_code == 401


def test_current_user_returns_user(monkeypatch):
    body = {"id": USER_ID, "email": "a@example.com", "role": "friend"}
    monkeypatch.setattr(httpx, "get", fake_get(200, body))
    assert current_user(make_request("session=abc")).role == "friend"


def test_current_user_reports_auth_outage(monkeypatch):
    def get(url, headers, timeout):
        raise httpx.ConnectError("down")

    monkeypatch.setattr(httpx, "get", get)
    with pytest.raises(HTTPException) as error:
        current_user(make_request("session=abc"))
    assert error.value.status_code == 502


@pytest.mark.parametrize(
    ("role", "viewer_ok", "admin_ok"),
    [("member", False, False), ("friend", True, False), ("admin", True, True)],
)
def test_role_gates(role, viewer_ok, admin_ok):
    user = UserOut(id=USER_ID, email="a@example.com", role=role)
    for gate, allowed in ((require_viewer, viewer_ok), (require_admin, admin_ok)):
        if allowed:
            assert gate(user) == user
        else:
            with pytest.raises(HTTPException) as error:
                gate(user)
            assert error.value.status_code == 403
