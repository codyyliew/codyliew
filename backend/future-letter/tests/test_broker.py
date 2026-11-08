import os
import time
from uuid import UUID, uuid4

import pytest

from backend import broker

pytestmark = pytest.mark.skipif("RABBITMQ_URL" not in os.environ, reason="needs RabbitMQ")

RETRY_BASE_SECONDS = 0.2


@pytest.fixture
def channel():
    with broker.connect(os.environ["RABBITMQ_URL"]) as connection:
        channel = broker.open_channel(connection)
        retry_queue = broker.declare_retry_queue(
            channel, broker.get_retry_delay_ms(RETRY_BASE_SECONDS, 1)
        )
        for queue in (broker.SEND_QUEUE, broker.DEAD_QUEUE, retry_queue):
            channel.queue_purge(queue)
        yield channel


def wait_for_message(channel, queue: str) -> tuple[int, UUID]:
    deadline = time.monotonic() + 5
    while time.monotonic() < deadline:
        method, _properties, body = channel.basic_get(queue)
        if method is not None:
            return method.delivery_tag, UUID(body.decode())
        time.sleep(0.05)
    raise AssertionError(f"no message on {queue}")


def test_published_letters_reach_the_send_queue(channel):
    letter_ids = [uuid4(), uuid4()]
    broker.publish_letters(os.environ["RABBITMQ_URL"], letter_ids)
    received = [wait_for_message(channel, broker.SEND_QUEUE) for _ in letter_ids]
    assert [letter_id for _tag, letter_id in received] == letter_ids


def test_retry_returns_to_send_queue_after_its_delay(channel):
    letter_id = uuid4()
    started = time.monotonic()
    broker.publish_retry(channel, RETRY_BASE_SECONDS, letter_id, 1)
    assert wait_for_message(channel, broker.SEND_QUEUE)[1] == letter_id
    assert time.monotonic() - started >= RETRY_BASE_SECONDS


def test_rejected_message_is_dead_lettered(channel):
    letter_id = uuid4()
    broker.publish(channel, broker.SEND_QUEUE, letter_id)
    tag, _ = wait_for_message(channel, broker.SEND_QUEUE)
    channel.basic_nack(tag, requeue=False)
    assert wait_for_message(channel, broker.DEAD_QUEUE)[1] == letter_id


def test_retry_delay_doubles_per_attempt():
    delays = [broker.get_retry_delay_ms(30, attempt) for attempt in (1, 2, 3, 4)]
    assert delays == [30_000, 60_000, 120_000, 240_000]
