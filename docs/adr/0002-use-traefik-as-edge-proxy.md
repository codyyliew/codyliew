# 0002: Use Traefik as the edge proxy

Status: accepted (2026-12-08)

## Context

Every app published its own port (`localtest.me:3000`, `letters.localtest.me:3001`, `auth.localtest.me:8081`, ...), so local URLs differed from production and auth cookies could not be `Secure`. The author wants to learn host-based routing and carry it to a later deployment (#52). Epic #23 asks for subdomain routing and local HTTPS.

## Decision

A Traefik container is the only way into the stack. It listens on port 80 and routes by `Host` header, read from docker labels on each service (`exposedByDefault=false`, `docker.sock` mounted read-only). Apps publish no ports. The dashboard is served at `traefik.localtest.me`. Local HTTPS is added on top with mkcert certificates through the file provider (#45).

## Consequences

- Each service declares its own hostname beside its definition; adding an app is one labels block.
- Routes exist only at runtime: check them on the dashboard or with `curl` per host.
- Traefik reads the Docker socket, which is root-equivalent access to Docker on the host. Read-only mount, `exposedByDefault=false` and a constraint on the `com.docker.compose.project` label limit what it routes to this project's labelled services, not what it can see.
- Deployment can swap the mkcert certificates for Traefik's built-in ACME.
- Rejected: Caddy with a static Caddyfile and `tls internal` (one visible route file and no socket mount, but routes live apart from their services). nginx with mkcert (manual certificate generation and renewal, certbot in production).
