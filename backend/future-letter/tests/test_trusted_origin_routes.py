from collections.abc import Iterator

import pytest
from fastapi.dependencies.models import Dependant
from fastapi.routing import APIRoute
from starlette.routing import BaseRoute

from backend.api import create_app
from backend.auth import require_trusted_origin

STATE_CHANGING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


@pytest.fixture(autouse=True)
def settings_env(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://unused")
    monkeypatch.setenv("TRUSTED_ORIGIN", "http://site.test")
    monkeypatch.setenv("AUTH_INTERNAL_URL", "http://auth.test")


def dependency_calls(dependant: Dependant) -> Iterator[object]:
    for dependency in dependant.dependencies:
        yield dependency.call
        yield from dependency_calls(dependency)


def api_routes(routes: list[BaseRoute]) -> Iterator[APIRoute]:
    for route in routes:
        if isinstance(route, APIRoute):
            yield route
        included_router = getattr(route, "original_router", None)
        if included_router is not None:
            yield from api_routes(included_router.routes)


def state_changing_routes() -> list[APIRoute]:
    routes = list(api_routes(create_app().routes))
    return [route for route in routes if route.methods & STATE_CHANGING_METHODS]


def routes_missing_trusted_origin(routes: list[APIRoute]) -> list[str]:
    return [
        f"{','.join(sorted(route.methods))} {route.path}"
        for route in routes
        if require_trusted_origin not in dependency_calls(route.dependant)
    ]


def test_app_has_state_changing_routes():
    assert state_changing_routes()


def test_every_state_changing_route_requires_trusted_origin():
    missing = routes_missing_trusted_origin(state_changing_routes())
    assert not missing, f"routes without require_trusted_origin: {missing}"
