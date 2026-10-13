from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    trusted_origin: str
    session_ttl_days: int = 30
    session_max_days: int = 90
    cookie_secure: bool = True
    cookie_domain: str | None = None


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
