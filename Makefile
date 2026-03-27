.PHONY: help start stop restart logs clean build test dev prod

help:
	@echo "🎮 Tic-Tac-Toe Game - Available Commands"
	@echo "========================================"
	@echo ""
	@echo "Development:"
	@echo "  make dev              - Start development environment"
	@echo "  make dev-logs         - View development logs"
	@echo "  make dev-frontend     - Start only frontend dev server"
	@echo ""
	@echo "Docker:"
	@echo "  make start            - Start all services (Docker Compose)"
	@echo "  make stop             - Stop all services"
	@echo "  make restart          - Restart all services"
	@echo "  make logs             - View all service logs"
	@echo "  make logs-nakama      - View Nakama logs only"
	@echo "  make logs-db          - View PostgreSQL logs only"
	@echo ""
	@echo "Building:"
	@echo "  make build            - Build Docker images"
	@echo "  make build-frontend   - Build frontend only"
	@echo "  make build-backend    - Build backend only"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean            - Stop services and remove containers"
	@echo "  make clean-all        - Hard reset (remove volumes and images)"
	@echo "  make clean-frontend   - Clean frontend node_modules"
	@echo ""
	@echo "Database:"
	@echo "  make db-reset         - Reset database"
	@echo "  make db-backup        - Backup database to backup.sql"
	@echo "  make db-restore       - Restore database from backup.sql"
	@echo "  make db-shell         - Connect to PostgreSQL shell"
	@echo ""
	@echo "Testing:"
	@echo "  make test-frontend    - Run frontend tests"
	@echo "  make test-backend     - Run backend tests"
	@echo ""
	@echo "Production:"
	@echo "  make prod             - Start production environment"
	@echo "  make prod-build       - Build production images"
	@echo ""

# Development
dev:
	@echo "Starting development environment..."
	docker-compose up -d
	@echo "Frontend: http://localhost:3000"
	@echo "Nakama: http://localhost:7350"

dev-logs:
	docker-compose logs -f

dev-frontend:
	cd frontend && npm install && npm run dev

# Docker Management
start:
	@echo "Starting services..."
	docker-compose up -d
	@echo "✅ Services started. Waiting for health checks..."
	@sleep 5
	@curl -s http://localhost:7350/health > /dev/null && echo "✅ Nakama is ready!" || echo "⚠️  Nakama is starting..."

stop:
	@echo "Stopping services..."
	docker-compose down
	@echo "✅ Services stopped"

restart:
	@echo "Restarting services..."
	docker-compose restart
	@echo "✅ Services restarted"

logs:
	docker-compose logs -f

logs-nakama:
	docker-compose logs -f nakama

logs-db:
	docker-compose logs -f postgres

logs-frontend:
	docker-compose logs -f frontend

# Building
build:
	@echo "Building Docker images..."
	docker-compose build

build-frontend:
	@echo "Building frontend image..."
	docker-compose build frontend

build-backend:
	@echo "Building Nakama image..."
	docker-compose build nakama

# Cleanup
clean:
	@echo "Stopping and removing containers..."
	docker-compose down
	@echo "✅ Cleaned up"

clean-all:
	@echo "Performing hard reset (removing volumes and images)..."
	docker-compose down -v
	docker system prune -f
	@echo "✅ Hard reset complete"

clean-frontend:
	@echo "Cleaning frontend..."
	cd frontend && rm -rf node_modules dist .next
	@echo "✅ Frontend cleaned"

# Database
db-reset:
	@echo "Resetting database..."
	docker-compose down -v
	docker-compose up -d postgres nakama-migration nakama
	@echo "✅ Database reset complete"

db-backup:
	@echo "Backing up database..."
	docker-compose exec postgres pg_dump -U nakama nakama > backup.sql
	@echo "✅ Database backed up to backup.sql"

db-restore:
	@echo "Restoring database..."
	docker-compose exec -T postgres psql -U nakama nakama < backup.sql
	@echo "✅ Database restored"

db-shell:
	docker-compose exec postgres psql -U nakama nakama

# Testing
test-frontend:
	cd frontend && npm test

test-backend:
	@echo "Backend testing coming soon..."

# Production
prod:
	@echo "Starting production environment..."
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
	@echo "✅ Production services started"

prod-build:
	@echo "Building production images..."
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Helper targets
health:
	@echo "Checking service health..."
	@curl -s http://localhost:7350/health && echo " ✅ Nakama" || echo " ❌ Nakama"
	@docker-compose exec postgres pg_isready -U nakama > /dev/null && echo " ✅ PostgreSQL" || echo " ❌ PostgreSQL"
	@curl -s http://localhost:3000 > /dev/null && echo " ✅ Frontend" || echo " ❌ Frontend"

ps:
	docker-compose ps

shell-frontend:
	docker-compose exec frontend sh

shell-nakama:
	docker-compose exec nakama sh

shell-db:
	docker-compose exec postgres bash
