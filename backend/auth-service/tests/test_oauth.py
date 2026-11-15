from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.rsa import generate_private_key

from backend.config import Settings
from backend.oauth import (
    LoginAttempt,
    OAuthError,
    compute_code_challenge,
    open_attempt,
    resolve_next_url,
    seal_attempt,
    verify_id_token,
)

CLIENT_ID = "client-123.apps.googleusercontent.com"
NONCE = "nonce-abc"
GOOGLE_KEY = generate_private_key(public_exponent=65537, key_size=2048)
ATTEMPT = LoginAttempt(state="state-1", nonce=NONCE, code_verifier="v" * 43, next_url="/")


@pytest.fixture(autouse=True)
def required_settings(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://localtest.me:3000")


def build_settings() -> Settings:
    return Settings(
        database_url="postgresql://unused",
        trusted_origin="http://localtest.me:3000",
        cookie_domain=".localtest.me",
        jwt_private_key_b64="unused",
    )


def build_id_token(**overrides: object) -> str:
    now = datetime.now(UTC)
    claims = {
        "iss": "https://accounts.google.com",
        "aud": CLIENT_ID,
        "sub": "google-sub-1",
        "email": "Me@Gmail.com",
        "email_verified": True,
        "nonce": NONCE,
        "iat": now,
        "exp": now + timedelta(minutes=5),
    } | overrides
    return jwt.encode(claims, GOOGLE_KEY, algorithm="RS256")


def verify(id_token: str) -> object:
    public_jwk = jwt.PyJWK.from_dict(
        jwt.algorithms.RSAAlgorithm.to_jwk(GOOGLE_KEY.public_key(), as_dict=True) | {"alg": "RS256"}
    )
    return verify_id_token(id_token, public_jwk, CLIENT_ID, NONCE)


def test_code_challenge_matches_rfc_7636_example():
    verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
    assert compute_code_challenge(verifier) == "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"


@pytest.mark.parametrize(
    ("next_url", "expected"),
    [
        (None, "http://localtest.me:3000/"),
        ("/timeline?year=2020", "http://localtest.me:3000/timeline?year=2020"),
        ("http://letters.localtest.me:3001/history", "http://letters.localtest.me:3001/history"),
        ("//evil.com/x", "http://localtest.me:3000/"),
        ("https://evil.com/", "http://localtest.me:3000/"),
        ("https://localtest.me.evil.com/", "http://localtest.me:3000/"),
        ("https://evil.com\\@letters.localtest.me/", "http://localtest.me:3000/"),
        ("javascript:alert(1)", "http://localtest.me:3000/"),
        ("/ok\nSet-Cookie: x", "http://localtest.me:3000/"),
    ],
)
def test_resolve_next_url_allows_only_trusted_targets(next_url, expected):
    assert resolve_next_url(next_url, build_settings()) == expected


def test_sealed_attempt_round_trips_with_matching_state():
    assert open_attempt(seal_attempt(ATTEMPT), "state-1") == ATTEMPT


@pytest.mark.parametrize(("sealed", "state"), [(None, "state-1"), ("x", None), ("x", "state-1")])
def test_open_attempt_rejects_missing_or_garbage(sealed, state):
    with pytest.raises(OAuthError):
        open_attempt(sealed, state)


def test_open_attempt_rejects_state_mismatch():
    with pytest.raises(OAuthError, match="state mismatch"):
        open_attempt(seal_attempt(ATTEMPT), "other-state")


def test_open_attempt_rejects_attempt_signed_by_another_key():
    forged_claims = {"state": "state-1", "nonce": NONCE, "code_verifier": "v", "next_url": "/"}
    forged = jwt.encode(forged_claims | {"aud": "google-login-attempt"}, "k" * 32)
    with pytest.raises(OAuthError):
        open_attempt(forged, "state-1")


def test_verify_id_token_returns_lowercased_identity():
    identity = verify(build_id_token())
    assert identity.subject == "google-sub-1"
    assert identity.email == "me@gmail.com"


@pytest.mark.parametrize(
    "overrides",
    [
        {"aud": "someone-else"},
        {"iss": "https://evil.example"},
        {"nonce": "replayed"},
        {"email_verified": False},
        {"exp": datetime.now(UTC) - timedelta(minutes=1)},
    ],
)
def test_verify_id_token_rejects_bad_claims(overrides):
    with pytest.raises(OAuthError):
        verify(build_id_token(**overrides))


def test_verify_id_token_rejects_token_signed_by_another_key():
    other_key = generate_private_key(public_exponent=65537, key_size=2048)
    token = jwt.encode(
        jwt.decode(build_id_token(), options={"verify_signature": False}),
        other_key,
        algorithm="RS256",
    )
    with pytest.raises(OAuthError):
        verify(token)
