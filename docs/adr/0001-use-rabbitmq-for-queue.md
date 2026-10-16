# 0001: Use RabbitMQ for the queue

Status: accepted (2026-10-15)

## Context

The queue is for learning and first carries future-letter email sending. The author already uses a Redis queue at work.

## Decision

Use RabbitMQ.

## Consequences

- Teaches acks, nacks, dead-letter exchanges, routing and per-message TTL, which a Redis queue has to emulate.
- Adds one service to `docker-compose.yml`, plus its config in `.env.example`, which needs approval when the work starts.
- Rejected: Redis Streams (less contrast with existing experience) and Postgres `SKIP LOCKED` (no new concepts).
