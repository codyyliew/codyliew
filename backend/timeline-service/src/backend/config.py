from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    trusted_origin: str
    auth_internal_url: str


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
