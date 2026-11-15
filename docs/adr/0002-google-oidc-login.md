# 0002: Google sign-in with a hand-rolled OIDC flow

Status: accepted (2026-11-09)

## Context

The authentication goal is to learn OAuth, not just password login. One provider is enough to learn the flow.

## Decision

Add Google sign-in to auth-service as authorization code + PKCE with `state` and `nonce`, written by hand on stdlib `urllib` and the existing `pyjwt`, with no OAuth library. A Google identity links automatically to an existing user with the same email.

## Consequences

- Every step (PKCE, state, nonce, code exchange, ID token verification) is visible and tested.
- No new dependency. The service now calls Google's token and JWKS endpoints.
- `users.password_hash` is nullable; Google-only users cannot log in with a password.
- Dev needs a `localhost` redirect URI that bounces to the `localtest.me` host, because Google rejects plain-HTTP redirect URIs on other hosts.
- Rejected: Authlib (hides the flow), refusing to link on matching email (friction, needs a separate linking flow). GitHub (plain OAuth2, no ID token) is a possible second provider for contrast.
