import os
from urllib.parse import parse_qs, urlsplit

import pytest
from conftest import TRUSTED_ORIGIN
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.db import make_engine
from backend.oauth import (
    LoginAttempt,
    OAuthError,
    ProviderIdentity,
    compute_code_challenge,
    get_identity_provider,
)
from backend.schema import OAuthIdentity, User

pytestmark = pytest.mark.skipif("DATABASE_URL" not in os.environ, reason="needs Postgres")

IDENTITY = ProviderIdentity(subject="google-sub-1", email="me@example.com")


class FakeGoogle:
    def __init__(self, identity: ProviderIdentity = IDENTITY) -> None:
        self.identity = identity
        self.received_codes: list[tuple[str, LoginAttempt]] = []

    def build_authorization_url(self, attempt: LoginAttempt) -> str:
        return f"https://accounts.example/auth?state={attempt.state}"

    def fetch_identity(self, code: str, attempt: LoginAttempt) -> ProviderIdentity:
        if code == "bad-code":
            raise OAuthError("token exchange failed")
        self.received_codes.append((code, attempt))
        return self.identity


@pytest.fixture
def fake_google(client):
    fake = FakeGoogle()
    client.app.dependency_overrides[get_identity_provider] = lambda: fake
    yield fake
    client.app.dependency_overrides.clear()


def start_google_login(client, next_url: str = "/timeline") -> str:
    response = client.get("/auth/google/start", params={"next": next_url}, follow_redirects=False)
    assert response.status_code == 303
    return parse_qs(urlsplit(response.headers["location"]).query)["state"][0]


def finish_google_login(client, state: str, code: str = "good-code"):
    return client.get(
        "/auth/google/callback", params={"code": code, "state": state}, follow_redirects=False
    )


def count_rows(model) -> int:
    engine = make_engine()
    with Session(engine) as session:
        total = len(session.scalars(select(model)).all())
    engine.dispose()
    return total


def test_google_login_creates_user_and_redirects_to_next(client, fake_google):
    response = finish_google_login(client, start_google_login(client))
    assert response.status_code == 303
    assert response.headers["location"] == f"{TRUSTED_ORIGIN}/timeline"
    assert client.get("/auth/me").json()["email"] == "me@example.com"
    assert client.cookies.get("access") is not None
    assert client.cookies.get("google_login") is None


def test_google_login_is_idempotent_for_the_same_subject(client, fake_google):
    finish_google_login(client, start_google_login(client))
    client.post("/auth/logout")
    finish_google_login(client, start_google_login(client))
    assert count_rows(User) == 1
    assert count_rows(OAuthIdentity) == 1


def test_google_login_links_existing_password_account(client, fake_google):
    user_id = client.post(
        "/auth/signup", json={"email": "me@example.com", "password": "correct horse"}
    ).json()["id"]
    client.post("/auth/logout")
    finish_google_login(client, start_google_login(client))
    assert client.get("/auth/me").json()["id"] == user_id
    assert (
        client.post(
            "/auth/login", json={"email": "me@example.com", "password": "correct horse"}
        ).status_code
        == 200
    )


@pytest.mark.parametrize("password", ["anything-at-all", "unknown-user-timing-pad"])
def test_google_only_user_cannot_log_in_with_a_password(client, fake_google, password):
    finish_google_login(client, start_google_login(client))
    client.post("/auth/logout")
    response = client.post("/auth/login", json={"email": "me@example.com", "password": password})
    assert response.status_code == 401


@pytest.mark.parametrize(("state", "code"), [("forged-state", "good-code"), (None, "bad-code")])
def test_failed_callback_redirects_to_login_without_a_session(client, fake_google, state, code):
    real_state = start_google_login(client)
    response = finish_google_login(client, state or real_state, code)
    assert response.headers["location"] == f"{TRUSTED_ORIGIN}/login?error=google"
    assert client.get("/auth/me").status_code == 401


def test_callback_without_start_cookie_is_rejected(client, fake_google):
    response = finish_google_login(client, "any-state")
    assert response.headers["location"].endswith("/login?error=google")
    assert fake_google.received_codes == []


def test_start_rejects_untrusted_next(client, fake_google):
    finish_google_login(client, start_google_login(client, "https://evil.com/"))
    assert fake_google.received_codes[0][1].next_url == f"{TRUSTED_ORIGIN}/"


def test_start_returns_404_when_google_is_not_configured(client):
    assert client.get("/auth/google/start", follow_redirects=False).status_code == 404


def test_start_sends_pkce_challenge_to_google(client, monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "client-123")
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET", "secret")
    monkeypatch.setenv("GOOGLE_REDIRECT_URI", f"{TRUSTED_ORIGIN}/auth/google/callback")
    response = client.get("/auth/google/start", follow_redirects=False)
    location = urlsplit(response.headers["location"])
    query = {key: values[0] for key, values in parse_qs(location.query).items()}
    assert location.netloc == "accounts.google.com"
    assert query["code_challenge_method"] == "S256"
    assert query["scope"] == "openid email"
    assert "code_verifier" not in query
    cookie = response.headers["set-cookie"].lower()
    assert "path=/auth/google" in cookie and "httponly" in cookie and "domain" not in cookie
    assert len(query["code_challenge"]) == len(compute_code_challenge("x"))


def test_callback_on_another_host_bounces_to_the_public_host(client, fake_google, monkeypatch):
    monkeypatch.setenv("AUTH_PUBLIC_URL", TRUSTED_ORIGIN)
    response = client.get(
        "http://localhost:8081/auth/google/callback?code=c&state=s", follow_redirects=False
    )
    assert response.headers["location"] == f"{TRUSTED_ORIGIN}/auth/google/callback?code=c&state=s"
    assert fake_google.received_codes == []
