#!/bin/bash
# ==============================================================================
# Local Docker Build and Test Script for Linux/Mac
# ==============================================================================

set -e

echo "🚀 EduBridge Local Docker Build"
echo "================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Check Docker
echo -e "${CYAN}🔍 Checking Docker...${NC}"
if ! docker version > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker is running${NC}"

# Check Docker Compose
if ! docker-compose version > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker Compose is not available${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker Compose is available${NC}"

# Check .env file
echo -e "\n${CYAN}📋 Checking environment file...${NC}"
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from template...${NC}"
    cp .env.docker .env
    echo -e "${YELLOW}⚠️  Please update .env with your actual values${NC}"
    echo -e "${YELLOW}    Continuing with default values for local testing...${NC}"
else
    echo -e "${GREEN}✅ .env file found${NC}"
fi

# Create required directories
echo -e "\n${CYAN}📁 Creating required directories...${NC}"
mkdir -p logs uploads pythonApi/logs ssl
echo -e "${GREEN}   Created required directories${NC}"

# Stop existing containers
echo -e "\n${CYAN}🛑 Stopping existing containers (if any)...${NC}"
docker-compose -f docker-compose.local.yml down --remove-orphans 2>&1 || true

# Clean up old images (optional)
echo ""
read -p "Clean up old images? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${CYAN}🧹 Removing old images...${NC}"
    docker-compose -f docker-compose.local.yml down --rmi all -v 2>&1 || true
    echo -e "${GREEN}✅ Cleaned up old images and volumes${NC}"
fi

# Build images
echo -e "\n${CYAN}🔨 Building Docker images...${NC}"
echo -e "${CYAN}   This may take 5-10 minutes on first build...${NC}"
echo ""

docker-compose -f docker-compose.local.yml build --no-cache

echo -e "\n${GREEN}✅ Build completed successfully${NC}"

# Start services
echo -e "\n${CYAN}🚀 Starting services...${NC}"
docker-compose -f docker-compose.local.yml up -d
echo -e "${GREEN}✅ Services started${NC}"

# Wait for services
echo -e "\n${CYAN}⏳ Waiting for services to be healthy...${NC}"
echo -e "${CYAN}   This may take 1-2 minutes...${NC}"
echo ""

timeout=180
elapsed=0
interval=5

while [ $elapsed -lt $timeout ]; do
    sleep $interval
    elapsed=$((elapsed + interval))
    
    # Check health of all services
    if docker-compose -f docker-compose.local.yml ps | grep -q "unhealthy"; then
        echo "   Waiting... ($elapsed/$timeout seconds)"
        continue
    fi
    
    # Check if all services are running
    running=$(docker-compose -f docker-compose.local.yml ps | grep -c "Up" || true)
    if [ "$running" -eq 5 ]; then
        echo -e "${GREEN}✅ All services are healthy!${NC}"
        break
    fi
    
    echo "   Waiting... ($elapsed/$timeout seconds)"
done

if [ $elapsed -ge $timeout ]; then
    echo -e "${YELLOW}⚠️  Timeout waiting for services. Checking status...${NC}"
fi

# Show service status
echo -e "\n${CYAN}📊 Service Status:${NC}"
docker-compose -f docker-compose.local.yml ps

# Test endpoints
echo -e "\n${CYAN}🧪 Testing endpoints...${NC}"

# Test Qdrant
if curl -s -f http://localhost:6333/healthz > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Qdrant: Healthy${NC}"
else
    echo -e "${YELLOW}   ⚠️  Qdrant: Not ready yet${NC}"
fi

# Test RAG API
sleep 2
if curl -s -f http://localhost:8000/health > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ RAG API: Healthy${NC}"
else
    echo -e "${YELLOW}   ⚠️  RAG API: Not ready yet${NC}"
fi

# Test Frontend
sleep 2
if curl -s -f http://localhost:3000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Frontend: Healthy${NC}"
else
    echo -e "${YELLOW}   ⚠️  Frontend: Not ready yet (may take longer)${NC}"
fi

# Show logs
echo -e "\n${CYAN}📋 Recent logs:${NC}"
docker-compose -f docker-compose.local.yml logs --tail=10

# Summary
echo ""
echo -e "${CYAN}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}🎉 Local build completed!${NC}"
echo -e "${CYAN}═══════════════════════════════════════════════════════${NC}"

echo -e "\n${CYAN}📍 Access Points:${NC}"
echo "   Frontend:      http://localhost:3000"
echo "   RAG API:       http://localhost:8000"
echo "   API Docs:      http://localhost:8000/docs"
echo "   Qdrant UI:     http://localhost:6333/dashboard"
echo ""

echo -e "${CYAN}📝 Useful Commands:${NC}"
echo -e "${NC}   View logs:     docker-compose -f docker-compose.local.yml logs -f${NC}"
echo -e "${NC}   Stop all:      docker-compose -f docker-compose.local.yml down${NC}"
echo -e "${NC}   Restart:       docker-compose -f docker-compose.local.yml restart${NC}"
echo -e "${NC}   Status:        docker-compose -f docker-compose.local.yml ps${NC}"
echo ""

echo -e "${CYAN}💡 Tip: If frontend takes time, check logs with:${NC}"
echo "   docker-compose -f docker-compose.local.yml logs -f frontend"
echo ""
