from email.message import EmailMessage
from typing import ClassVar, Self

import pytest

from backend import worker
from backend.config import SmtpSettings


class FakeSmtp:
    instances: ClassVar[list["FakeSmtp"]] = []

    def __init__(self, host: str, port: int, timeout: float) -> None:
        self.address = (host, port)
        self.calls: list[str] = []
        self.message: EmailMessage | None = None
        FakeSmtp.instances.append(self)

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *exc_info: object) -> None:
        return None

    def starttls(self) -> None:
        self.calls.append("starttls")

    def login(self, user: str, password: str) -> None:
        self.calls.append(f"login:{user}:{password}")

    def send_message(self, message: EmailMessage) -> None:
        self.message = message


@pytest.fixture(autouse=True)
def fake_smtp(monkeypatch):
    FakeSmtp.instances = []
    monkeypatch.setattr(worker.smtplib, "SMTP", FakeSmtp)


def test_send_email_builds_message_without_tls_or_login():
    smtp = SmtpSettings(
        smtp_host="mailpit", smtp_port=1025, smtp_from="letters@site.test", smtp_starttls=False
    )
    worker.send_email(smtp, "you@example.com", "Open me in 2030", "hello future")
    client = FakeSmtp.instances[0]
    assert client.address == ("mailpit", 1025)
    assert client.calls == []
    assert client.message["To"] == "you@example.com"
    assert client.message["From"] == "letters@site.test"
    assert client.message["Subject"] == "Open me in 2030"
    assert client.message.get_content().strip() == "hello future"


def test_send_email_uses_starttls_and_login_when_configured():
    smtp = SmtpSettings(
        smtp_host="smtp.example.com", smtp_from="a@b.test", smtp_user="u", smtp_password="p"
    )
    worker.send_email(smtp, "you@example.com", "s", "x")
    assert FakeSmtp.instances[0].calls == ["starttls", "login:u:p"]
