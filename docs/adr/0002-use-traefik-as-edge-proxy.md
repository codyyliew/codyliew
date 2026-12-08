# 0002: Use Traefik as the edge proxy

Status: accepted (2026-12-08)

## Context

Every app published its own port (`localtest.me:3000`, `letters.localtest.me:3001`, `auth.localtest.me:8081`, ...), so local URLs differed from production and auth cookies could not be `Secure`. The author wants to learn host-based routing and carry it to a later deployment (#52). Epic #23 asks for subdomain routing and local HTTPS.

## Decision

A Traefik container serves every app. It listens on 127.0.0.1:80 and routes by `Host` header, read from docker labels on each service of this compose project (`exposedByDefault=false`, a constraint on `com.docker.compose.project`). Dev tool UIs (Mailpit, RabbitMQ) keep their loopback ports. Apps publish no ports. The dashboard is served at `traefik.localtest.me`. Local HTTPS is added on top with mkcert certificates through the file provider (#45).

## Consequences

- Each service declares its own hostname beside its definition; adding an app is one labels block.
- Routes exist only at runtime: check them on the dashboard or with `curl` per host.
- Traefik reads the Docker socket, which is root-equivalent access to Docker on the host; a `:ro` mount does not stop API writes. The project constraint limits what it routes, not what it can see. Deployment (#52) puts a socket proxy in front of it.
- The dashboard has no auth and is reachable by any local process; it stays dev-only and is protected or removed before deployment (#52).
- Traefik skips a container until its healthcheck passes, so an API answers 404 for its first few seconds after a start.
- Deployment can swap the mkcert certificates for Traefik's built-in ACME.
- Rejected: Caddy with a static Caddyfile and `tls internal` (one visible route file and no socket mount, but routes live apart from their services). nginx with mkcert (manual certificate generation and renewal, certbot in production).
