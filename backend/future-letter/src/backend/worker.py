import logging
import smtplib
from collections.abc import Callable
from dataclasses import dataclass
from email.message import EmailMessage
from enum import StrEnum
from functools import partial
from uuid import UUID

from pika.adapters.blocking_connection import BlockingChannel
from pika.spec import Basic, BasicProperties
from sqlalchemy import Engine, func, select
from sqlalchemy.orm import Session

from backend import broker
from backend.config import SmtpSettings, get_broker_settings, get_settings, get_smtp_settings
from backend.db import make_engine
from backend.schema import Letter

log = logging.getLogger("worker")


SMTP_TIMEOUT_SECONDS = 30

type SendEmail = Callable[[str, str, str], None]


class Outcome(StrEnum):
    SENT = "sent"
    SKIPPED = "skipped"
    RETRY = "retry"
    FAILED = "failed"


def send_email(smtp: SmtpSettings, recipient: str, subject: str, body: str) -> None:
    message = EmailMessage()
    message["From"] = smtp.smtp_from
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(smtp.smtp_host, smtp.smtp_port, timeout=SMTP_TIMEOUT_SECONDS) as client:
        if smtp.smtp_starttls:
            client.starttls()
        if smtp.smtp_user:
            client.login(smtp.smtp_user, smtp.smtp_password)
        client.send_message(message)


def record_failure(letter: Letter, max_attempts: int, retry: Callable[[int], None]) -> Outcome:
    letter.attempts += 1
    if letter.attempts >= max_attempts:
        letter.status = "failed"
        return Outcome.FAILED
    retry(letter.attempts)
    return Outcome.RETRY


def deliver(
    engine: Engine,
    letter_id: UUID,
    max_attempts: int,
    send: SendEmail,
    retry: Callable[[int], None],
) -> Outcome:
    locked = select(Letter).where(Letter.id == letter_id).with_for_update()
    with Session(engine) as session, session.begin():
        letter = session.scalars(locked).first()
        if letter is None or letter.status != "queued":
            return Outcome.SKIPPED
        try:
            send(letter.recipient, letter.subject, letter.body)
        except Exception:
            log.exception("send failed for %s", letter.id)
            return record_failure(letter, max_attempts, retry)
        letter.status = "sent"
        letter.sent_at = func.now()
    return Outcome.SENT


@dataclass(frozen=True)
class Consumer:
    engine: Engine
    max_attempts: int
    retry_base_seconds: float
    send: SendEmail

    def on_message(
        self,
        channel: BlockingChannel,
        method: Basic.Deliver,
        properties: BasicProperties,
        body: bytes,
    ) -> None:
        try:
            letter_id = UUID(body.decode())
        except ValueError:
            log.error("dead-lettering malformed message %r", body)
            channel.basic_nack(method.delivery_tag, requeue=False)
            return
        retry = partial(broker.publish_retry, channel, self.retry_base_seconds, letter_id)
        outcome = deliver(self.engine, letter_id, self.max_attempts, self.send, retry)
        log.info("letter %s %s", letter_id, outcome)
        if outcome is Outcome.FAILED:
            channel.basic_nack(method.delivery_tag, requeue=False)
        else:
            channel.basic_ack(method.delivery_tag)


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    broker_settings = get_broker_settings()
    consumer = Consumer(
        engine=make_engine(),
        max_attempts=get_settings().max_attempts,
        retry_base_seconds=broker_settings.retry_base_seconds,
        send=partial(send_email, get_smtp_settings()),
    )
    broker.consume(broker_settings.rabbitmq_url, consumer.on_message)


if __name__ == "__main__":
    main()
