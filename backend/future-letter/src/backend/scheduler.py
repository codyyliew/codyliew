import logging
import time
from collections.abc import Callable
from functools import partial
from uuid import UUID

from sqlalchemy import Engine, func, select, update
from sqlalchemy.orm import Session

from backend import broker
from backend.config import get_broker_settings, get_settings
from backend.db import make_engine
from backend.schema import Letter

log = logging.getLogger("scheduler")


def enqueue_due(engine: Engine, batch_size: int, publish: Callable[[list[UUID]], None]) -> int:
    due = (
        select(Letter.id)
        .where(Letter.status == "pending", Letter.deliver_at <= func.now())
        .order_by(Letter.deliver_at)
        .limit(batch_size)
        .with_for_update(skip_locked=True)
    )
    with Session(engine) as session, session.begin():
        letter_ids = list(session.scalars(due))
        if letter_ids:
            publish(letter_ids)
            session.execute(update(Letter).where(Letter.id.in_(letter_ids)).values(status="queued"))
        return len(letter_ids)


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = get_settings()
    engine = make_engine()
    publish = partial(broker.publish_letters, get_broker_settings().rabbitmq_url)
    while True:
        queued = enqueue_due(engine, settings.batch_size, publish)
        if queued:
            log.info("queued %d letters", queued)
        time.sleep(settings.scheduler_interval_seconds)


if __name__ == "__main__":
    main()
