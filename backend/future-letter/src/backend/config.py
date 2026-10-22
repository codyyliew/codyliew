from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    trusted_origin: str
    auth_internal_url: str
    jwt_issuer: str = "auth-service"
    scheduler_interval_seconds: float = 60
    worker_interval_seconds: float = 5
    batch_size: int = 100
    max_attempts: int = 5


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
