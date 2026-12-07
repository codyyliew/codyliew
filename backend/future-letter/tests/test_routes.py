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


def can_change_state(route: RouteContext) -> bool:
    methods = route.methods or set()
    return not methods or bool(methods & STATE_CHANGING_METHODS)


def is_guarded(route: RouteContext) -> bool:
    dependant = getattr(route, "dependant", None)
    return dependant is not None and depends_on(dependant, require_trusted_origin)


def route_name(route: RouteContext) -> str:
    return f"{' '.join(sorted(route.methods or {'ANY'}))} {route.path}"


def state_changing_routes() -> list[RouteContext]:
    return [route for route in iter_route_contexts(create_app().routes) if can_change_state(route)]


def unguarded_route_names(routes: list[RouteContext]) -> list[str]:
    return [route_name(route) for route in routes if not is_guarded(route)]


def test_app_has_state_changing_routes():
    assert state_changing_routes()


def test_every_state_changing_route_requires_trusted_origin():
    unguarded = unguarded_route_names(state_changing_routes())
    assert not unguarded, f"routes missing require_trusted_origin: {unguarded}"
