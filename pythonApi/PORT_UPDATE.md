# 🔄 Port Configuration Update

## Port Mapping Changes

To avoid conflicts with other services, all database ports have been remapped to the **9000 range**.

### New Port Configuration

| Service | Internal Port | External Port (Host) | Previous Port |
|---------|---------------|---------------------|---------------|
| **Qdrant REST API** | 6333 | **9333** | 6333 |
| **Qdrant gRPC API** | 6334 | **9334** | 6334 |
| **Redis** | 6379 | **9379** | 6379 |

### Updated Access Points

- **Qdrant REST API**: `http://localhost:9333`
- **Qdrant Dashboard**: `http://localhost:9333/dashboard`
- **Qdrant gRPC**: `localhost:9334`
- **Redis**: `localhost:9379`

### Files Updated

1. ✅ `docker-compose.yml` - Port mappings
2. ✅ `.env.example` - Default configuration
3. ✅ `app/config.py` - Default port values
4. ✅ `start_server.py` - Health check URL
5. ✅ `quick-setup.sh` - Setup script

### What This Means

**Internal Container Ports (unchanged):**
- Qdrant still uses ports 6333/6334 inside the container
- Redis still uses port 6379 inside the container

**External Host Ports (changed):**
- Your host machine now accesses Qdrant at port 9333 (not 6333)
- Your host machine now accesses Redis at port 9379 (not 6379)

This prevents conflicts if you have other services using ports:
- 6333 (common for other vector databases)
- 6379 (common for Redis instances)
- 6334 (less common but possible)

### How to Use

**If you already have a `.env` file:**
```bash
# Update your existing .env file with new ports:
QDRANT_PORT=9333
QDRANT_GRPC_PORT=9334
REDIS_PORT=9379
```

**For new installations:**
```bash
# The .env.example already has the correct ports
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

**Restart services to apply changes:**
```bash
docker-compose down
docker-compose up -d
```

### Verification

Check if services are running on new ports:

```bash
# Test Qdrant REST API
curl http://localhost:9333/healthz

# Test Qdrant Dashboard (in browser)
# http://localhost:9333/dashboard

# Test Redis (if running)
redis-cli -p 9379 ping
```

### Benefits

✅ **No Port Conflicts**: Won't clash with standard Redis (6379) or other services  
✅ **Clean Port Range**: All services in 9000+ range  
✅ **Easy to Remember**: 9333, 9334, 9379 (similar to original)  
✅ **Production Ready**: Can run alongside other databases  

### Troubleshooting

**"Connection refused to port 9333"**
```bash
# Check if Docker containers are running
docker-compose ps

# Check if ports are correctly mapped
docker ps | grep edubridge

# Restart services
docker-compose restart
```

**"Port already in use"**
If even port 9333 is in use, you can change it in `docker-compose.yml`:
```yaml
ports:
  - "9433:6333"  # Use different port like 9433
```
Then update your `.env` file accordingly.

### Migration Notes

If you were using the old ports (6333, 6334, 6379):

1. **Stop old containers:**
   ```bash
   docker-compose down
   ```

2. **Update configuration:**
   - Update `.env` file with new ports
   - Or regenerate from `.env.example`

3. **Start with new ports:**
   ```bash
   docker-compose up -d
   ```

4. **Verify:**
   ```bash
   python start_server.py
   ```

---

**Updated:** October 16, 2025  
**Reason:** Prevent port conflicts with other services  
**Status:** ✅ All files updated
