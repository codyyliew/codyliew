import logging
import smtplib
import time
from collections.abc import Callable
from email.message import EmailMessage
from functools import partial

from sqlalchemy import Engine, func, select
from sqlalchemy.orm import Session

from backend.config import SmtpSettings, get_settings, get_smtp_settings
from backend.db import make_engine
from backend.schema import Letter

log = logging.getLogger("worker")


SMTP_TIMEOUT_SECONDS = 30
SUBJECT = "A letter from your past self"


def send_email(smtp: SmtpSettings, recipient: str, body: str) -> None:
    message = EmailMessage()
    message["From"] = smtp.smtp_from
    message["To"] = recipient
    message["Subject"] = SUBJECT
    message.set_content(body)
    with smtplib.SMTP(smtp.smtp_host, smtp.smtp_port, timeout=SMTP_TIMEOUT_SECONDS) as client:
        if smtp.smtp_starttls:
            client.starttls()
        if smtp.smtp_user:
            client.login(smtp.smtp_user, smtp.smtp_password)
        client.send_message(message)


def process_one(engine: Engine, max_attempts: int, send: Callable[[str, str], None]) -> bool:
    next_queued = (
        select(Letter)
        .where(Letter.status == "queued")
        .order_by(Letter.id)
        .limit(1)
        .with_for_update(skip_locked=True)
    )
    with Session(engine) as session, session.begin():
        letter = session.scalars(next_queued).first()
        if letter is None:
            return False
        try:
            send(letter.recipient, letter.body)
        except Exception:
            log.exception("send failed for %s", letter.id)
            letter.attempts += 1
            if letter.attempts >= max_attempts:
                letter.status = "failed"
        else:
            letter.status = "sent"
            letter.sent_at = func.now()
    return True


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = get_settings()
    engine = make_engine()
    send = partial(send_email, get_smtp_settings())
    while True:
        if not process_one(engine, settings.max_attempts, send):
            time.sleep(settings.worker_interval_seconds)


if __name__ == "__main__":
    main()
