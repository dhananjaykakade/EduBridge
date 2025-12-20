#!/bin/bash
# Quick start script for Docker deployment

set -e

echo "🐳 EduBridge Docker Deployment Setup"
echo "====================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker found: $(docker --version)"
echo "✅ Docker Compose found: $(docker-compose --version 2>/dev/null || docker compose version)"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env from .env.docker template..."
    cp .env.docker .env
    echo "⚠️  IMPORTANT: Edit .env file with your actual values before starting!"
    echo ""
    echo "Required values to set:"
    echo "  - JWT_SECRET (generate with: openssl rand -hex 64)"
    echo "  - GROQ_API_KEY"
    echo "  - POSTGRES_PASSWORD"
    echo "  - REDIS_PASSWORD"
    echo ""
    read -p "Press Enter to open .env file for editing, or Ctrl+C to exit..."
    ${EDITOR:-nano} .env
fi

echo ""
echo "🔍 Validating environment variables..."

# Check critical env vars
if grep -q "your-supabase-anon-key" .env || grep -q "change-this-password" .env; then
    echo "⚠️  WARNING: You're using default/placeholder values in .env"
    echo "   Please update all placeholders before deployment!"
    echo ""
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Deployment cancelled. Please update .env and try again."
        exit 1
    fi
fi

echo ""
echo "🏗️  Building Docker images..."
docker-compose build

echo ""
echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "🔍 Health Checks:"

# Check frontend
if curl -f http://localhost:3000/api/health &> /dev/null; then
    echo "✅ Frontend: http://localhost:3000"
else
    echo "⚠️  Frontend: Starting... (check logs with: docker-compose logs frontend)"
fi

# Check RAG API
if curl -f http://localhost:8000/health &> /dev/null; then
    echo "✅ RAG API: http://localhost:8000"
else
    echo "⚠️  RAG API: Starting... (check logs with: docker-compose logs rag-api)"
fi

# Check PostgreSQL
if docker-compose exec -T postgres pg_isready -U edubridge &> /dev/null; then
    echo "✅ PostgreSQL: localhost:5432"
else
    echo "⚠️  PostgreSQL: Starting..."
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping &> /dev/null; then
    echo "✅ Redis: localhost:6379"
else
    echo "⚠️  Redis: Starting..."
fi

# Check Qdrant
if curl -f http://localhost:6333/healthz &> /dev/null; then
    echo "✅ Qdrant: http://localhost:6333"
else
    echo "⚠️  Qdrant: Starting..."
fi

echo ""
echo "✨ Deployment complete!"
echo ""
echo "📍 Access your application:"
echo "   Frontend:        http://localhost:3000"
echo "   RAG API:         http://localhost:8000"
echo "   API Docs:        http://localhost:8000/docs"
echo "   Qdrant Dashboard: http://localhost:6333/dashboard"
echo ""
echo "📝 Useful commands:"
echo "   View logs:       docker-compose logs -f"
echo "   Stop services:   docker-compose down"
echo "   Restart:         docker-compose restart"
echo "   Check status:    docker-compose ps"
echo ""
echo "📚 See DOCKER_DEPLOYMENT.md for more information"
