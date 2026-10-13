import logging
import time

from sqlalchemy import Engine, func, select, update
from sqlalchemy.orm import Session

from backend.config import get_settings
from backend.db import make_engine
from backend.schema import Letter

log = logging.getLogger("scheduler")


def enqueue_due(engine: Engine, batch_size: int) -> int:
    due = (
        select(Letter.id)
        .where(Letter.status == "pending", Letter.deliver_at <= func.now())
        .order_by(Letter.deliver_at)
        .limit(batch_size)
        .with_for_update(skip_locked=True)
    )
    with Session(engine) as session, session.begin():
        result = session.execute(update(Letter).where(Letter.id.in_(due)).values(status="queued"))
        return result.rowcount


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = get_settings()
    engine = make_engine()
    while True:
        queued = enqueue_due(engine, settings.batch_size)
        if queued:
            log.info("queued %d letters", queued)
        time.sleep(settings.scheduler_interval_seconds)


if __name__ == "__main__":
    main()
