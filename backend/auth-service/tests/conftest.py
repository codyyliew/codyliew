import base64

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.serialization import Encoding, NoEncryption, PrivateFormat
from fastapi.testclient import TestClient
from sqlalchemy import delete
from sqlalchemy.orm import Session

from backend.api import create_app
from backend.db import make_engine
from backend.migrate import main as migrate
from backend.schema import User

TRUSTED_ORIGIN = "http://auth.example.test"


@pytest.fixture(autouse=True)
def jwt_private_key(monkeypatch):
    pem = Ed25519PrivateKey.generate().private_bytes(
        Encoding.PEM, PrivateFormat.PKCS8, NoEncryption()
    )
    monkeypatch.setenv("JWT_PRIVATE_KEY_B64", base64.b64encode(pem).decode())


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
