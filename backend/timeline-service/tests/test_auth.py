from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi import HTTPException
from starlette.requests import Request

from backend import auth
from backend.auth import current_user, require_admin, require_viewer
from backend.models import UserOut

USER_ID = "7f3c1f0e-9a57-4b8e-8d7b-0e7a3b0f2c11"
PRIVATE_KEY = Ed25519PrivateKey.generate()


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")
    monkeypatch.setattr(
        auth, "signing_key_for", lambda token: jwt.PyJWK.from_dict(public_jwk(), algorithm="EdDSA")
    )


def public_jwk() -> dict:
    return jwt.algorithms.OKPAlgorithm.to_jwk(PRIVATE_KEY.public_key(), as_dict=True)


def make_token(roles=None, issuer="auth-service", expires_in=timedelta(minutes=5), key=PRIVATE_KEY):
    claims = {
        "iss": issuer,
        "sub": USER_ID,
        "email": "a@example.com",
        "roles": {} if roles is None else roles,
        "exp": datetime.now(UTC) + expires_in,
    }
    return jwt.encode(claims, key, algorithm="EdDSA")


def make_request(token: str | None) -> Request:
    headers = [] if token is None else [(b"cookie", f"access={token}".encode())]
    return Request({"type": "http", "headers": headers})


def status_of(request: Request) -> int:
    with pytest.raises(HTTPException) as error:
        current_user(request)
    return error.value.status_code


def test_current_user_requires_cookie():
    assert status_of(make_request(None)) == 401


def test_current_user_rejects_garbage_token():
    assert status_of(make_request("not-a-jwt")) == 401


def test_current_user_rejects_expired_token():
    assert status_of(make_request(make_token(expires_in=timedelta(minutes=-1)))) == 401


def test_current_user_rejects_wrong_issuer():
    assert status_of(make_request(make_token(issuer="someone-else"))) == 401


def test_current_user_rejects_token_signed_with_other_key():
    assert status_of(make_request(make_token(key=Ed25519PrivateKey.generate()))) == 401


def test_current_user_returns_claims():
    user = current_user(make_request(make_token({"timeline": "friend"})))
    assert user.email == "a@example.com"
    assert user.roles == {"timeline": "friend"}


def test_current_user_reports_auth_outage(monkeypatch):
    def unreachable(token):
        raise jwt.PyJWKClientConnectionError("down")

    monkeypatch.setattr(auth, "signing_key_for", unreachable)
    assert status_of(make_request(make_token())) == 502


@pytest.mark.parametrize(
    ("roles", "viewer_ok", "admin_ok"),
    [
        ({}, False, False),
        ({"timeline": "member"}, False, False),
        ({"letters": "admin"}, False, False),
        ({"timeline": "friend"}, True, False),
        ({"timeline": "admin"}, True, True),
    ],
)
def test_role_gates(roles, viewer_ok, admin_ok):
    user = UserOut(id=USER_ID, email="a@example.com", roles=roles)
    for gate, allowed in ((require_viewer, viewer_ok), (require_admin, admin_ok)):
        if allowed:
            assert gate(user) == user
        else:
            with pytest.raises(HTTPException) as error:
                gate(user)
            assert error.value.status_code == 403
