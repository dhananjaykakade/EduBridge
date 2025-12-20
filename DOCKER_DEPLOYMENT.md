# 🐳 Docker Deployment Guide

Complete guide for deploying EduBridge using Docker and Docker Compose.

## 📋 Prerequisites

- Docker Engine 20.10+ installed
- Docker Compose 2.0+ installed
- At least 4GB RAM available
- 10GB free disk space

## 🚀 Quick Start

### 1. Environment Setup

```bash
# Copy environment template
cp .env.docker .env

# Edit .env with your actual values
# IMPORTANT: Set all required API keys and secrets
```

### 2. Build and Run

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 3. Access Services

- **Frontend**: http://localhost:3000
- **RAG API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **PostgreSQL**: localhost:5432
- **Qdrant Dashboard**: http://localhost:6333/dashboard
- **Redis**: localhost:6379

## 📦 Services Overview

### Frontend (Next.js)
- **Container**: `edubridge-frontend`
- **Port**: 3000
- **Image**: Built from root Dockerfile
- **Dependencies**: PostgreSQL, RAG API

### RAG API (Python/FastAPI)
- **Container**: `edubridge-rag-api`
- **Port**: 8000
- **Image**: Built from pythonApi/Dockerfile
- **Dependencies**: Qdrant, Redis

### PostgreSQL Database
- **Container**: `edubridge-postgres`
- **Port**: 5432
- **Image**: postgres:15-alpine
- **Volume**: postgres_data
- **Schema**: Auto-initialized from scripts/02schema.sql

### Qdrant Vector Database
- **Container**: `edubridge-qdrant`
- **Ports**: 6333 (REST), 6334 (gRPC)
- **Image**: qdrant/qdrant:v1.7.4
- **Volume**: qdrant_storage

### Redis Cache
- **Container**: `edubridge-redis`
- **Port**: 6379
- **Image**: redis:7-alpine
- **Volume**: redis_data

## 🔧 Configuration

### Required Environment Variables

Edit `.env` file with these required values:

```bash
# JWT Secret (CRITICAL)
JWT_SECRET=generate-with-openssl-rand-hex-64

# Supabase (or use local PostgreSQL)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
SUPABASE_SERVICE_ROLE_KEY=your-key

# AI API Keys
GROQ_API_KEY=gsk_your-key
OPENAI_API_KEY=sk-your-key
GEMINI_API_KEY=your-key

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset

# Database (if using local PostgreSQL)
POSTGRES_PASSWORD=secure-password-here
REDIS_PASSWORD=secure-redis-password
```

### Using Local PostgreSQL vs Supabase

**Option 1: Use Supabase (Recommended for production)**
```bash
# Set Supabase credentials in .env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Comment out or remove DATABASE_URL
# DATABASE_URL=...
```

**Option 2: Use Local PostgreSQL (Docker)**
```bash
# Set local database URL in .env
DATABASE_URL=postgresql://edubridge:your-password@postgres:5432/edubridge_db

# Note: You'll need to modify the app to use PostgreSQL instead of Supabase client
# This requires code changes in lib/supabase.ts
```

## 🏗️ Build Commands

### Build Specific Service

```bash
# Build frontend only
docker-compose build frontend

# Build RAG API only
docker-compose build rag-api

# Build with no cache
docker-compose build --no-cache
```

### Rebuild After Code Changes

```bash
# Stop services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Or specific service
docker-compose up -d --build frontend
```

## 🔍 Monitoring & Logs

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f frontend
docker-compose logs -f rag-api
docker-compose logs -f postgres

# Last 100 lines
docker-compose logs --tail=100 frontend
```

### Health Checks

```bash
# Check all services status
docker-compose ps

# Check specific service health
docker inspect edubridge-frontend | grep -A 10 Health

# Manual health checks
curl http://localhost:3000/api/health
curl http://localhost:8000/health
```

### Resource Usage

```bash
# View resource usage
docker stats

# View specific container
docker stats edubridge-frontend
```

## 🗄️ Database Management

### Initialize Database

Database is automatically initialized with schema on first run.

```bash
# Check if schema was applied
docker-compose exec postgres psql -U edubridge -d edubridge_db -c "\dt"

# View users table
docker-compose exec postgres psql -U edubridge -d edubridge_db -c "SELECT * FROM users LIMIT 5;"
```

### Backup Database

```bash
# Backup PostgreSQL
docker-compose exec postgres pg_dump -U edubridge edubridge_db > backup_$(date +%Y%m%d).sql

# Backup Qdrant data
docker cp edubridge-qdrant:/qdrant/storage ./qdrant_backup_$(date +%Y%m%d)
```

### Restore Database

```bash
# Restore PostgreSQL
docker-compose exec -T postgres psql -U edubridge edubridge_db < backup_20251121.sql

# Restore Qdrant
docker cp ./qdrant_backup_20251121 edubridge-qdrant:/qdrant/storage
docker-compose restart qdrant
```

## 🔄 Updates & Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build
```

### Update Docker Images

```bash
# Pull latest base images
docker-compose pull

# Rebuild services
docker-compose up -d --build
```

### Clean Up

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v

# Remove unused images
docker image prune -a

# Remove all unused resources
docker system prune -a --volumes
```

## 🐛 Troubleshooting

### Service Won't Start

```bash
# Check logs for errors
docker-compose logs [service-name]

# Restart specific service
docker-compose restart [service-name]

# Rebuild service
docker-compose up -d --build [service-name]
```

### Port Conflicts

If ports are already in use:

```bash
# Check what's using the port
# Windows
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :3000

# Kill the process or change port in docker-compose.yml
# Example: "3001:3000" to use port 3001 externally
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Test connection
docker-compose exec postgres psql -U edubridge -d edubridge_db -c "SELECT 1;"
```

### Out of Memory

```bash
# Check resource usage
docker stats

# Increase Docker memory limit in Docker Desktop settings
# Or reduce workers/replicas in docker-compose.yml
```

### Network Issues

```bash
# Recreate network
docker-compose down
docker network prune
docker-compose up -d

# Check network
docker network ls
docker network inspect edubridge-network
```

## 🔒 Security Considerations

### Production Deployment

1. **Never use default passwords**
   ```bash
   # Generate secure passwords
   openssl rand -base64 32
   ```

2. **Use secrets management**
   ```bash
   # Use Docker secrets instead of environment variables
   # See: https://docs.docker.com/engine/swarm/secrets/
   ```

3. **Enable HTTPS**
   - Use reverse proxy (nginx, traefik)
   - Get SSL certificates (Let's Encrypt)

4. **Restrict ports**
   ```yaml
   # In docker-compose.yml, only expose necessary ports
   # Don't expose database ports to public
   ```

5. **Use read-only filesystems where possible**
   ```yaml
   services:
     frontend:
       read_only: true
       tmpfs:
         - /tmp
         - /var/run
   ```

## 📊 Performance Optimization

### Resource Limits

```yaml
# Add to docker-compose.yml services
services:
  frontend:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### Scale Services

```bash
# Scale RAG API to 3 instances
docker-compose up -d --scale rag-api=3

# Note: Requires load balancer configuration
```

### Caching

Redis is already configured for caching. Monitor usage:

```bash
docker-compose exec redis redis-cli INFO stats
```

## 🚀 Production Deployment

### Using Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml edubridge

# Check services
docker service ls

# Scale service
docker service scale edubridge_rag-api=3
```

### Using Kubernetes

Convert to Kubernetes manifests:

```bash
# Install kompose
# https://kompose.io/

# Convert docker-compose to k8s
kompose convert -f docker-compose.yml

# Deploy to k8s
kubectl apply -f .
```

## 📝 Common Commands Reference

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart all services
docker-compose restart

# View logs
docker-compose logs -f

# Execute command in container
docker-compose exec frontend sh
docker-compose exec rag-api bash

# Check service status
docker-compose ps

# Remove all containers and volumes
docker-compose down -v

# Rebuild specific service
docker-compose up -d --build frontend

# Pull latest images
docker-compose pull

# View resource usage
docker stats
```

## 🆘 Support

If you encounter issues:

1. Check logs: `docker-compose logs -f`
2. Verify environment variables in `.env`
3. Ensure all required ports are available
4. Check Docker has enough resources allocated
5. Review TROUBLESHOOTING.md

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Next.js Docker Guide](https://nextjs.org/docs/deployment#docker-image)
- [FastAPI Docker Guide](https://fastapi.tiangolo.com/deployment/docker/)

---

**Last Updated**: November 21, 2025  
**Docker Compose Version**: 3.8  
**Tested On**: Docker 24.0+, Docker Compose 2.20+
