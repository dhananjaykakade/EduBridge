# 🔌 Quick Port Reference Card

```
┌─────────────────────────────────────────────────────────────────┐
│                  EduBridge Services - Port Map                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Application Services:                                           │
│  ├─ Next.js Frontend ............ http://localhost:3000         │
│  └─ FastAPI Backend ............. http://localhost:8000         │
│                                                                  │
│  Database Services (Docker):                                     │
│  ├─ Qdrant REST API ............. http://localhost:9333         │
│  ├─ Qdrant Dashboard ............ http://localhost:9333/dashboard│
│  ├─ Qdrant gRPC ................. localhost:9334                │
│  └─ Redis Cache ................. localhost:9379                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Environment Variables (.env)

```bash
# Backend API
API_PORT=8000

# Qdrant Vector Database  
QDRANT_HOST=localhost
QDRANT_PORT=9333
QDRANT_GRPC_PORT=9334

# Redis Cache
REDIS_HOST=localhost
REDIS_PORT=9379
```

## Quick Commands

```bash
# Start all database services
docker-compose up -d

# Check services are running
docker-compose ps

# Test Qdrant
curl http://localhost:9333/healthz

# Test Redis
redis-cli -p 9379 ping

# Start API server
python start_server.py
```

## Access URLs

| Service | URL | Description |
|---------|-----|-------------|
| API Docs | http://localhost:8000/docs | Interactive API documentation |
| API Health | http://localhost:8000/health | Health check endpoint |
| Qdrant Dashboard | http://localhost:9333/dashboard | Vector database UI |
| Frontend | http://localhost:3000 | Next.js application |

---

**Note:** All database ports are in the **9000 range** to avoid conflicts!
