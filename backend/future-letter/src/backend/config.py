from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    trusted_origin: str
    auth_internal_url: str
    jwt_issuer: str = "auth-service"
    scheduler_interval_seconds: float = 60
    batch_size: int = 100
    max_attempts: int = 5


class BrokerSettings(BaseSettings):
    rabbitmq_url: str
    retry_base_seconds: float = 30


class SmtpSettings(BaseSettings):
    smtp_host: str
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str
    smtp_starttls: bool = True


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]


def get_broker_settings() -> BrokerSettings:
    return BrokerSettings()  # type: ignore[call-arg]


def get_smtp_settings() -> SmtpSettings:
    return SmtpSettings()  # type: ignore[call-arg]
