from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    trusted_origin: str
    session_ttl_days: int = 30
    session_max_days: int = 90
    cookie_secure: bool = True
    cookie_domain: str | None = None
    jwt_private_key_b64: str
    jwt_issuer: str = "auth-service"
    access_ttl_minutes: int = 15
    google_client_id: str | None = None
    google_client_secret: str | None = None
    google_redirect_uri: str | None = None
    auth_public_url: str | None = None


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
