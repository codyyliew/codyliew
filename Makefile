DEV := -f docker-compose.yml -f docker-compose.dev.yml

.DEFAULT_GOAL := dev

.PHONY: dev up down build logs ps env keys

env:
	@test -f .env || { cp .env.example .env; echo "created .env from .env.example"; }
	@! grep -q '^[^#]*localtest\.me:[0-9]' .env || { echo ".env has pre-Traefik :port URLs; copy the URL values from .env.example" >&2; exit 1; }

keys: env
	@grep -q '^JWT_PRIVATE_KEY_B64=.\+' .env || { \
		key=$$(openssl genpkey -algorithm ed25519 | base64 | tr -d '\n'); \
		sed -i.bak "s|^JWT_PRIVATE_KEY_B64=.*|JWT_PRIVATE_KEY_B64=$$key|" .env && rm -f .env.bak; \
		echo "generated JWT signing key in .env"; }

dev: keys
	docker compose $(DEV) up -d --build

up: keys
	docker compose up -d --build

down:
	docker compose $(DEV) down

build: keys
	docker compose build

ps:
	docker compose $(DEV) ps

logs:
	docker compose $(DEV) logs -f --tail=20
