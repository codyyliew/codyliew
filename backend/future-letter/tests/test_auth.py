from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi import HTTPException
from starlette.requests import Request

from backend import auth
from backend.auth import current_user

USER_ID = "7f3c1f0e-9a57-4b8e-8d7b-0e7a3b0f2c11"
PRIVATE_KEY = Ed25519PrivateKey.generate()


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")
    public_jwk = jwt.algorithms.OKPAlgorithm.to_jwk(PRIVATE_KEY.public_key(), as_dict=True)
    monkeypatch.setattr(
        auth, "signing_key_for", lambda token: jwt.PyJWK.from_dict(public_jwk, algorithm="EdDSA")
    )


def make_token(issuer="auth-service", expires_in=timedelta(minutes=5), key=PRIVATE_KEY) -> str:
    claims = {"iss": issuer, "sub": USER_ID, "exp": datetime.now(UTC) + expires_in}
    return jwt.encode(claims, key, algorithm="EdDSA")


def make_request(token: str | None) -> Request:
    headers = [] if token is None else [(b"cookie", f"access={token}".encode())]
    return Request({"type": "http", "headers": headers})


def status_of(request: Request) -> int:
    with pytest.raises(HTTPException) as error:
        current_user(request)
    return error.value.status_code


def test_valid_token_yields_user_id():
    assert str(current_user(make_request(make_token())).id) == USER_ID


def test_missing_cookie_is_unauthenticated():
    assert status_of(make_request(None)) == 401


def test_expired_token_is_unauthenticated():
    assert status_of(make_request(make_token(expires_in=timedelta(minutes=-1)))) == 401


def test_wrong_issuer_is_unauthenticated():
    assert status_of(make_request(make_token(issuer="someone-else"))) == 401


def test_token_signed_by_other_key_is_unauthenticated():
    assert status_of(make_request(make_token(key=Ed25519PrivateKey.generate()))) == 401
