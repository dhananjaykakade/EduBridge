# 🔌 Port Mapping Visual Guide

## Before vs After

```
┌─────────────────────────────────────────────────────────────────┐
│                        BEFORE (v1.0)                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Host Machine                    Docker Container               │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 6333 ───┼──────────────>│ Qdrant REST  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 6334 ───┼──────────────>│ Qdrant gRPC  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 6379 ───┼──────────────>│ Redis Cache  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ⚠️  PROBLEM: May conflict with other services!                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        AFTER (v2.0) ✅                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Host Machine                    Docker Container               │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 9333 ───┼──────────────>│ Port 6333    │               │
│  │ (NEW) 🆕     │               │ Qdrant REST  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 9334 ───┼──────────────>│ Port 6334    │               │
│  │ (NEW) 🆕     │               │ Qdrant gRPC  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ┌──────────────┐               ┌──────────────┐               │
│  │ Port 9379 ───┼──────────────>│ Port 6379    │               │
│  │ (NEW) 🆕     │               │ Redis Cache  │               │
│  └──────────────┘               └──────────────┘               │
│                                                                  │
│  ✅ SOLUTION: No conflicts with standard services!             │
└─────────────────────────────────────────────────────────────────┘
```

## Port Range Organization

```
┌─────────────────────────────────────────────────────────────────┐
│                    Port Range Map                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  3000 ─────────► Next.js Frontend (unchanged)                   │
│                                                                  │
│  6379 ─────────► [Available for other Redis]                    │
│  6333-6334 ────► [Available for other databases]                │
│                                                                  │
│  8000 ─────────► FastAPI Backend (unchanged)                    │
│                                                                  │
│  9333 ─────────► Qdrant REST API (NEW) 🆕                      │
│  9334 ─────────► Qdrant gRPC API (NEW) 🆕                      │
│  9379 ─────────► Redis Cache (NEW) 🆕                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     EduBridge System - Port Map                      │
└─────────────────────────────────────────────────────────────────────┘

                          ┌─────────────────┐
                          │   Web Browser   │
                          └────────┬────────┘
                                   │
                ┌──────────────────┼──────────────────┐
                │                  │                  │
                ↓ :3000            ↓ :8000           ↓ :9333
        ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
        │   Next.js    │──→│   FastAPI    │──→│   Qdrant     │
        │   Frontend   │   │   Backend    │   │   Database   │
        └──────────────┘   └──────────────┘   └──────────────┘
              ↓                    ↓                   ↓
        Port 3000           Port 8000            Port 9333 (REST)
                                   │             Port 9334 (gRPC)
                                   │
                                   ↓ :9379
                          ┌──────────────┐
                          │    Redis     │
                          │    Cache     │
                          └──────────────┘
                               Port 9379

┌───────────────────────────────────────────────────────────────────┐
│                           Legend                                   │
├───────────────────────────────────────────────────────────────────┤
│  :3000  = Frontend (Next.js)           [Unchanged]                │
│  :8000  = Backend API (FastAPI)        [Unchanged]                │
│  :9333  = Vector DB REST (Qdrant)      [CHANGED from 6333] 🆕    │
│  :9334  = Vector DB gRPC (Qdrant)      [CHANGED from 6334] 🆕    │
│  :9379  = Cache (Redis)                [CHANGED from 6379] 🆕    │
└───────────────────────────────────────────────────────────────────┘
```

## Docker Container Mapping

```
┌─────────────────────────────────────────────────────────────────┐
│              Docker Container Port Mapping                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Container: edubridge-qdrant                                     │
│  ┌────────────────────────────────────────────────────┐         │
│  │  Host Port 9333  ──→  Container Port 6333 (REST)  │         │
│  │  Host Port 9334  ──→  Container Port 6334 (gRPC)  │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                  │
│  Container: edubridge-redis                                      │
│  ┌────────────────────────────────────────────────────┐         │
│  │  Host Port 9379  ──→  Container Port 6379         │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                  │
│  Note: Internal container ports remain standard!                │
│        Only host machine access ports changed.                  │
└─────────────────────────────────────────────────────────────────┘
```

## Configuration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                Configuration Sources                             │
└─────────────────────────────────────────────────────────────────┘

1. Default Values (config.py)
   ├─ QDRANT_PORT = 9333
   ├─ QDRANT_GRPC_PORT = 9334
   └─ REDIS_PORT = 9379

2. Environment Variables (.env)
   ├─ QDRANT_PORT=9333
   ├─ QDRANT_GRPC_PORT=9334
   └─ REDIS_PORT=9379

3. Docker Compose (docker-compose.yml)
   ├─ "9333:6333"  # Host:Container
   ├─ "9334:6334"
   └─ "9379:6379"

4. Application Runtime
   └─ Connects to localhost:9333

┌─────────────────────────────────────────────────────────────────┐
│  Priority: Environment (.env) > Defaults (config.py)            │
└─────────────────────────────────────────────────────────────────┘
```

## Access Patterns

```
┌─────────────────────────────────────────────────────────────────┐
│                    How to Access Services                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  From Browser:                                                   │
│  ├─ http://localhost:3000          → Frontend                   │
│  ├─ http://localhost:8000/docs     → API Documentation          │
│  └─ http://localhost:9333/dashboard → Qdrant Dashboard 🆕       │
│                                                                  │
│  From Code (Python):                                             │
│  ├─ QdrantClient(host="localhost", port=9333)                   │
│  └─ redis.Redis(host="localhost", port=9379)                    │
│                                                                  │
│  From CLI:                                                       │
│  ├─ curl http://localhost:9333/healthz                          │
│  └─ redis-cli -p 9379 ping                                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Migration Visual

```
┌─────────────────────────────────────────────────────────────────┐
│                    Migration Steps                               │
└─────────────────────────────────────────────────────────────────┘

Step 1: Stop Old Configuration
    ┌──────────────────┐
    │ docker-compose   │
    │      down        │
    └──────────────────┘
            ↓
Step 2: Update Configuration
    ┌──────────────────┐
    │  Update .env:    │
    │  6333 → 9333    │
    │  6334 → 9334    │
    │  6379 → 9379    │
    └──────────────────┘
            ↓
Step 3: Start New Configuration
    ┌──────────────────┐
    │ docker-compose   │
    │      up -d       │
    └──────────────────┘
            ↓
Step 4: Verify
    ┌──────────────────┐
    │ curl localhost:  │
    │    9333/healthz  │
    └──────────────────┘
            ↓
    ┌──────────────────┐
    │  ✅ Success!     │
    └──────────────────┘
```

## Quick Reference Card

```
╔════════════════════════════════════════════════════════════════╗
║                  QUICK PORT REFERENCE                          ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  Service              Old Port    New Port    URL             ║
║  ─────────────────    ────────    ────────    ─────────────   ║
║  Qdrant REST          6333    →   9333    →   :9333          ║
║  Qdrant gRPC          6334    →   9334    →   :9334          ║
║  Redis Cache          6379    →   9379    →   :9379          ║
║                                                                ║
║  Dashboard:  http://localhost:9333/dashboard                  ║
║  Health:     http://localhost:9333/healthz                    ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
```

---

**Last Updated:** October 16, 2025  
**All ports successfully remapped to 9000 range! 🎯**
