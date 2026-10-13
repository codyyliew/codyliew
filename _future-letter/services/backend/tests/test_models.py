from datetime import UTC, datetime, timedelta

import pytest
from pydantic import ValidationError

from backend.models import LetterCreate


def payload(**overrides):
    base = {
        "recipient": "me@example.com",
        "body": "hello future me",
        "deliver_at": datetime.now(UTC) + timedelta(days=1),
        "timezone": "Asia/Kuala_Lumpur",
    }
    return base | overrides


def test_valid():
    LetterCreate(**payload())


@pytest.mark.parametrize(
    "overrides",
    [
        {"recipient": "not-an-email"},
        {"body": ""},
        {"timezone": "Mars/Base"},
        {"deliver_at": datetime.now(UTC) - timedelta(days=1)},
        {"deliver_at": datetime(2099, 1, 1)},
    ],
)
def test_invalid(overrides):
    with pytest.raises(ValidationError):
        LetterCreate(**payload(**overrides))
