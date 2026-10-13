import pytest
from pydantic import ValidationError

from backend.models import EventIn


@pytest.mark.parametrize(
    "overrides",
    [{"year": 1800}, {"year": 3000}, {"title": ""}, {"title": "x" * 201}, {"summary": "x" * 2001}],
)
def test_event_invalid(overrides):
    with pytest.raises(ValidationError):
        EventIn(**({"year": 2026, "title": "Trip", "summary": "Solo"} | overrides))


def test_event_allows_empty_summary():
    EventIn(year=2026, title="Trip", summary="")
