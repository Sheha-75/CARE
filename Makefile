# CARE Platform — developer convenience targets
# Requires: Docker, Docker Compose

.PHONY: up down build logs restart clean dev-backend dev-frontend

## One-command production startup
up:
	@[ -f .env ] || (echo "ERROR: .env not found. Run: cp .env.example .env" && exit 1)
	docker compose up --build -d
	@echo "\n✅  CARE is starting up..."
	@echo "   Frontend: http://localhost:3000"
	@echo "   Backend:  http://localhost:8080"
	@echo "   Logs:     make logs\n"

## Stop all containers
down:
	docker compose down

## Rebuild and restart
restart:
	docker compose down
	docker compose up --build -d

## Stream logs
logs:
	docker compose logs -f

## Remove containers and volumes (WARNING: deletes all data)
clean:
	docker compose down -v --remove-orphans
	docker rmi care-platform-v4.3-backend care-platform-v4.3-frontend 2>/dev/null || true

## Run backend locally (requires Java 21 + Maven + PostgreSQL)
dev-backend:
	cd backend && SEED_DEMO=true mvn spring-boot:run

## Run frontend locally  
dev-frontend:
	cd frontend && npm run dev
