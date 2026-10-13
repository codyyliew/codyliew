import os
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from backend.api import create_app
from backend.db import make_engine
from backend.migrate import main as migrate
from backend.schema import AuthSession, User, UserAppRole

pytestmark = pytest.mark.skipif("DATABASE_URL" not in os.environ, reason="needs Postgres")

CREDENTIALS = {"email": "Me@Example.com", "password": "correct horse"}
TRUSTED_ORIGIN = "http://auth.example.test"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("COOKIE_SECURE", "false")
    monkeypatch.setenv("COOKIE_DOMAIN", ".example.test")
    monkeypatch.setenv("TRUSTED_ORIGIN", TRUSTED_ORIGIN)
    migrate()
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(delete(User))
    engine.dispose()
    with TestClient(create_app(), base_url=TRUSTED_ORIGIN) as test_client:
        yield test_client


def test_signup_signs_in_and_normalizes_email(client):
    response = client.post("/auth/signup", json=CREDENTIALS)
    assert response.status_code == 201
    assert response.json()["email"] == "me@example.com"
    assert "httponly" in response.headers["set-cookie"].lower()
    assert client.get("/auth/me").json()["email"] == "me@example.com"


def test_signup_duplicate_email_conflicts(client):
    client.post("/auth/signup", json=CREDENTIALS)
    other = client.post("/auth/signup", json=CREDENTIALS | {"email": "ME@example.com"})
    assert other.status_code == 409


def test_me_requires_session(client):
    assert client.get("/auth/me").status_code == 401


def test_login_and_logout(client):
    client.post("/auth/signup", json=CREDENTIALS)
    client.post("/auth/logout")
    assert client.get("/auth/me").status_code == 401
    assert client.post("/auth/login", json=CREDENTIALS).status_code == 200
    assert client.get("/auth/me").status_code == 200
    assert client.post("/auth/logout").status_code == 204
    assert client.get("/auth/me").status_code == 401


def test_login_rejects_wrong_password_and_unknown_email(client):
    client.post("/auth/signup", json=CREDENTIALS)
    client.post("/auth/logout")
    wrong = client.post("/auth/login", json=CREDENTIALS | {"password": "nope-nope"})
    unknown = client.post("/auth/login", json=CREDENTIALS | {"email": "x@example.com"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_expired_session_is_rejected(client):
    client.post("/auth/signup", json=CREDENTIALS)
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(update(AuthSession).values(expires_at=datetime.now(UTC) - timedelta(1)))
    engine.dispose()
    assert client.get("/auth/me").status_code == 401


def test_stored_session_is_hashed_and_password_is_not_plaintext(client):
    client.post("/auth/signup", json=CREDENTIALS)
    token = client.cookies.get("session")
    engine = make_engine()
    with Session(engine) as session:
        stored_token = session.scalars(select(AuthSession.token_hash)).one()
        stored_password = session.scalars(select(User.password_hash)).one()
    engine.dispose()
    assert stored_token != token
    assert stored_password.startswith("$argon2")


def test_cookie_is_scoped_to_the_shared_domain(client):
    response = client.post("/auth/signup", json=CREDENTIALS)
    assert "domain=.example.test" in response.headers["set-cookie"].lower()


def test_untrusted_origin_is_rejected_on_post(client):
    evil = {"origin": "http://evil.example.test"}
    assert client.post("/auth/signup", json=CREDENTIALS, headers=evil).status_code == 403
    assert client.post("/auth/login", json=CREDENTIALS, headers=evil).status_code == 403
    assert client.post("/auth/logout", headers=evil).status_code == 403


def test_trusted_origin_is_accepted_on_post(client):
    trusted = {"origin": TRUSTED_ORIGIN}
    assert client.post("/auth/signup", json=CREDENTIALS, headers=trusted).status_code == 201


def test_cors_allows_credentials_only_for_the_trusted_origin(client):
    preflight = {
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type",
    }
    allowed = client.options("/auth/login", headers={"origin": TRUSTED_ORIGIN} | preflight)
    assert allowed.headers["access-control-allow-origin"] == TRUSTED_ORIGIN
    assert allowed.headers["access-control-allow-credentials"] == "true"
    denied = client.options(
        "/auth/login", headers={"origin": "http://evil.example.test"} | preflight
    )
    assert "access-control-allow-origin" not in denied.headers


def set_session_times(created_days_ago: float, expires_in_days: float) -> datetime:
    now = datetime.now(UTC)
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(
            update(AuthSession).values(
                created_at=now - timedelta(days=created_days_ago),
                expires_at=now + timedelta(days=expires_in_days),
            )
        )
    engine.dispose()
    return now


def read_session_times() -> AuthSession:
    engine = make_engine()
    with Session(engine) as session:
        auth_session = session.scalars(select(AuthSession)).one()
    engine.dispose()
    return auth_session


def test_session_is_renewed_when_less_than_half_the_ttl_remains(client):
    client.post("/auth/signup", json=CREDENTIALS)
    set_session_times(created_days_ago=20, expires_in_days=10)
    response = client.get("/auth/me")
    remaining = read_session_times().expires_at - datetime.now(UTC)
    assert timedelta(days=29, hours=23) < remaining <= timedelta(days=30)
    assert "max-age=2592000" in response.headers["set-cookie"].lower()


def test_session_is_not_renewed_while_more_than_half_the_ttl_remains(client):
    client.post("/auth/signup", json=CREDENTIALS)
    set_session_times(created_days_ago=1, expires_in_days=29)
    before = read_session_times().expires_at
    response = client.get("/auth/me")
    assert "set-cookie" not in response.headers
    assert read_session_times().expires_at == before


def test_renewal_is_capped_at_the_hard_limit(client):
    client.post("/auth/signup", json=CREDENTIALS)
    set_session_times(created_days_ago=85, expires_in_days=1)
    response = client.get("/auth/me")
    auth_session = read_session_times()
    assert auth_session.expires_at == auth_session.created_at + timedelta(days=90)
    max_age = int(response.headers["set-cookie"].lower().split("max-age=")[1].split(";")[0])
    assert 4 * 86400 < max_age <= 5 * 86400


def test_session_at_the_hard_limit_is_not_renewed(client):
    client.post("/auth/signup", json=CREDENTIALS)
    set_session_times(created_days_ago=89.9, expires_in_days=0.1)
    cap = read_session_times().created_at + timedelta(days=90)
    engine = make_engine()
    with Session(engine) as session, session.begin():
        session.execute(update(AuthSession).values(expires_at=cap))
    engine.dispose()
    response = client.get("/auth/me")
    assert "set-cookie" not in response.headers
    assert read_session_times().expires_at == cap


def grant_role(app, role):
    engine = make_engine()
    with Session(engine) as session, session.begin():
        user_id = session.scalars(select(User.id)).one()
        session.add(UserAppRole(user_id=user_id, app=app, role=role))
    engine.dispose()


def decode_access(client, token):
    jwk = client.get("/.well-known/jwks.json").json()["keys"][0]
    return jwt.decode(
        token,
        jwt.PyJWK(jwk).key,
        algorithms=["EdDSA"],
        issuer="auth-service",
        options={"require": ["exp", "sub", "iss"]},
    )


def test_new_user_has_no_roles(client):
    assert client.post("/auth/signup", json=CREDENTIALS).json()["roles"] == {}
    assert client.get("/auth/me").json()["roles"] == {}


def test_signup_sets_verifiable_access_token(client):
    user = client.post("/auth/signup", json=CREDENTIALS).json()
    claims = decode_access(client, client.cookies.get("access"))
    assert claims["sub"] == user["id"]
    assert claims["email"] == "me@example.com"
    assert claims["roles"] == {}


def test_access_token_header_uses_published_kid(client):
    client.post("/auth/signup", json=CREDENTIALS)
    kid = client.get("/.well-known/jwks.json").json()["keys"][0]["kid"]
    assert jwt.get_unverified_header(client.cookies.get("access"))["kid"] == kid


def test_me_reissues_access_token_when_roles_change(client):
    client.post("/auth/signup", json=CREDENTIALS)
    before = client.cookies.get("access")
    grant_role("timeline", "admin")
    assert client.get("/auth/me").json()["roles"] == {"timeline": "admin"}
    after = client.cookies.get("access")
    assert after != before
    assert decode_access(client, after)["roles"] == {"timeline": "admin"}


def test_me_issues_access_token_when_missing(client):
    client.post("/auth/signup", json=CREDENTIALS)
    client.cookies.delete("access")
    client.get("/auth/me")
    assert client.cookies.get("access") is not None


def test_logout_clears_access_token(client):
    client.post("/auth/signup", json=CREDENTIALS)
    client.post("/auth/logout")
    assert client.cookies.get("access") is None


def test_jwks_publishes_one_ed25519_key(client):
    keys = client.get("/.well-known/jwks.json").json()["keys"]
    assert len(keys) == 1
    assert keys[0]["kty"] == "OKP"
    assert keys[0]["crv"] == "Ed25519"
    assert keys[0]["alg"] == "EdDSA"
