# 0002: Use Traefik as the edge proxy

Status: accepted (2026-12-08)

## Context

Every app published its own port (`localtest.me:3000`, `letters.localtest.me:3001`, `auth.localtest.me:8081`, ...), so local URLs differed from production. The author wants to learn host-based routing and carry it to a real deployment. Epic #23 asks for subdomain routing; local HTTPS is #45 and deployment is #52.

## Decision

A Traefik container serves every app. It listens on loopback port 80 (IPv4 and IPv6) and routes by `Host` header, read from docker labels on each service of this compose project (`exposedByDefault=false`, a constraint on `com.docker.compose.project`). Apps publish no ports. Dev tool UIs (Mailpit, RabbitMQ) keep their loopback ports. The dashboard router exists in the dev overlay only, at `traefik.localtest.me`.

## Consequences

- Each service declares its own hostname beside its definition; adding an app is one labels block.
- Routes exist only at runtime: check them on the dashboard or with `curl` per host.
- Traefik reads the Docker socket, which is root-equivalent access to Docker on the host; a `:ro` mount does not stop API writes. The project constraint limits what it routes, not what it can see.
- The dashboard has no auth and is readable by any local process while the dev overlay runs.
- Traefik routes to a container only while its healthcheck passes, so an API that is starting or unhealthy answers 404; `make logs` shows why.

## Options rejected

- Caddy with a static Caddyfile and `tls internal`: one visible route file and no socket mount, but routes live apart from their services.
- nginx with mkcert: manual certificate generation and renewal, certbot in production.
