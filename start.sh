#!/bin/bash

# Tic-Tac-Toe Game - Quick Start Script

set -e

echo "🎮 Tic-Tac-Toe Multiplayer Game - Quick Start"
echo "=============================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose."
    exit 1
fi

echo "✅ Docker and Docker Compose found"
echo ""

# Confirm starting services
echo "This script will:"
echo "1. Build Docker images"
echo "2. Start PostgreSQL, Nakama, and React frontend"
echo "3. Run database migrations"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

echo ""
echo "🚀 Starting services..."
echo ""

# Start services
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
echo ""

# Wait for Nakama to be healthy
echo "Checking Nakama health..."
for i in {1..30}; do
    if curl -s http://localhost:7350/health > /dev/null; then
        echo "✅ Nakama is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Nakama failed to start"
        docker-compose logs nakama
        exit 1
    fi
    echo "Waiting... ($i/30)"
    sleep 2
done

echo ""
echo "✅ All services are running!"
echo ""
echo "📍 Access points:"
echo "   Frontend:        http://localhost:3000"
echo "   Nakama HTTP API: http://localhost:7350"
echo "   Nakama Socket:   ws://localhost:7351"
echo "   Nakama Console:  http://localhost:7352 (defaultkey)"
echo "   PostgreSQL:      localhost:5432"
echo ""
echo "📖 Documentation:"
echo "   Setup Guide:     cat SETUP.md"
echo "   API Reference:   cat API.md"
echo "   Development:     cat DEVELOPMENT.md"
echo ""
echo "🎮 Next steps:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Create an account or login"
echo "3. Play a game!"
echo ""
echo "📊 View logs:"
echo "   docker-compose logs -f            (all services)"
echo "   docker-compose logs -f nakama     (backend only)"
echo "   docker-compose logs -f frontend   (frontend only)"
echo ""
echo "🛑 Stop services:"
echo "   docker-compose down"
echo ""
