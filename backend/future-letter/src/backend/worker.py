import logging
import time

from sqlalchemy import Engine, func, select
from sqlalchemy.orm import Session

from backend.config import get_settings
from backend.db import make_engine
from backend.schema import Letter

log = logging.getLogger("worker")


def send_email(recipient: str, body: str) -> None:
    log.info("would send email to %s (%d chars)", recipient, len(body))


def process_one(engine: Engine, max_attempts: int) -> bool:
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
            send_email(letter.recipient, letter.body)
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
    while True:
        if not process_one(engine, settings.max_attempts):
            time.sleep(settings.worker_interval_seconds)


if __name__ == "__main__":
    main()
