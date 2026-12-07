import pytest
from fastapi.dependencies.models import Dependant
from fastapi.routing import RouteContext, iter_route_contexts

from backend.api import create_app
from backend.auth import require_trusted_origin

STATE_CHANGING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")


def depends_on(dependant: Dependant, dependency: object) -> bool:
    return any(
        child.call is dependency or depends_on(child, dependency)
        for child in dependant.dependencies
    )


def state_changing_routes() -> list[RouteContext]:
    return [
        route
        for route in iter_route_contexts(create_app().routes)
        if (route.methods or set()) & STATE_CHANGING_METHODS
    ]


def unguarded_route_names(routes: list[RouteContext]) -> list[str]:
    return [
        f"{' '.join(sorted(route.methods))} {route.path}"
        for route in routes
        if not depends_on(route.dependant, require_trusted_origin)
    ]


def test_app_has_state_changing_routes():
    assert state_changing_routes()


def test_every_state_changing_route_requires_trusted_origin():
    unguarded = unguarded_route_names(state_changing_routes())
    assert not unguarded, f"routes missing require_trusted_origin: {unguarded}"
