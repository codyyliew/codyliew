from collections.abc import Callable, Iterable
from uuid import UUID

import pika
from pika.adapters.blocking_connection import BlockingChannel
from pika.spec import Basic, BasicProperties

SEND_QUEUE = "letters.send"
DEAD_QUEUE = "letters.dead"
PERSISTENT = BasicProperties(delivery_mode=pika.DeliveryMode.Persistent)

type MessageHandler = Callable[[BlockingChannel, Basic.Deliver, BasicProperties, bytes], None]


def connect(url: str) -> pika.BlockingConnection:
    return pika.BlockingConnection(pika.URLParameters(url))


def open_channel(connection: pika.BlockingConnection) -> BlockingChannel:
    channel = connection.channel()
    channel.queue_declare(DEAD_QUEUE, durable=True)
    channel.queue_declare(
        SEND_QUEUE,
        durable=True,
        arguments={"x-dead-letter-exchange": "", "x-dead-letter-routing-key": DEAD_QUEUE},
    )
    channel.confirm_delivery()
    return channel


def publish(channel: BlockingChannel, queue: str, letter_id: UUID) -> None:
    channel.basic_publish("", queue, str(letter_id).encode(), PERSISTENT, mandatory=True)


def publish_letters(url: str, letter_ids: Iterable[UUID]) -> None:
    with connect(url) as connection:
        channel = open_channel(connection)
        for letter_id in letter_ids:
            publish(channel, SEND_QUEUE, letter_id)


def get_retry_delay_ms(base_seconds: float, attempt: int) -> int:
    return round(base_seconds * 1000 * 2 ** (attempt - 1))


def declare_retry_queue(channel: BlockingChannel, delay_ms: int) -> str:
    queue = f"letters.retry.{delay_ms}"
    channel.queue_declare(
        queue,
        durable=True,
        arguments={
            "x-message-ttl": delay_ms,
            "x-dead-letter-exchange": "",
            "x-dead-letter-routing-key": SEND_QUEUE,
        },
    )
    return queue


def publish_retry(
    channel: BlockingChannel, base_seconds: float, letter_id: UUID, attempt: int
) -> None:
    queue = declare_retry_queue(channel, get_retry_delay_ms(base_seconds, attempt))
    publish(channel, queue, letter_id)


def consume(url: str, on_message: MessageHandler) -> None:
    with connect(url) as connection:
        channel = open_channel(connection)
        channel.basic_qos(prefetch_count=1)
        channel.basic_consume(SEND_QUEUE, on_message)
        channel.start_consuming()
