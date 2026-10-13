import pytest
from pydantic import ValidationError

from backend.models import LoginRequest, SignupRequest


@pytest.mark.parametrize(
    "overrides",
    [{"email": "nope"}, {"password": "short"}, {"password": "x" * 129}],
)
def test_signup_invalid(overrides):
    with pytest.raises(ValidationError):
        SignupRequest(**({"email": "a@example.com", "password": "long-enough"} | overrides))


def test_signup_valid():
    SignupRequest(email="a@example.com", password="long-enough")


def test_login_accepts_short_password():
    LoginRequest(email="a@example.com", password="x")
