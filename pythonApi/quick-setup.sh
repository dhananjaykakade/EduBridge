#!/bin/bash
# Quick setup script for EduBridge RAG API (bash version)

echo "======================================================================"
echo "🎓 EduBridge RAG API - Quick Setup Script"
echo "======================================================================"

# Check if Docker is running
if ! docker ps > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

echo "✅ Docker is running"

# Check if .env exists
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Created .env file from template"
        echo "⚠️  IMPORTANT: Edit .env and add your GROQ_API_KEY"
    else
        echo "❌ .env.example not found"
        exit 1
    fi
else
    echo "✅ .env file exists"
fi

# Start Qdrant
echo ""
echo "🚀 Starting Qdrant database..."
docker-compose up -d

# Wait for Qdrant to be ready
echo "⏳ Waiting for Qdrant to be ready..."
sleep 5

# Check if Qdrant is running
if curl -s http://localhost:9333/healthz > /dev/null 2>&1; then
    echo "✅ Qdrant is running"
else
    echo "⚠️  Qdrant might not be ready yet. Give it a moment."
fi

echo ""
echo "======================================================================"
echo "✅ Setup Complete!"
echo "======================================================================"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your GROQ_API_KEY"
echo "2. Install Python dependencies: pip install -r requirements.txt"
echo "3. Start the server: python start_server.py"
echo ""
echo "Qdrant Dashboard: http://localhost:9333/dashboard"
echo "======================================================================"
