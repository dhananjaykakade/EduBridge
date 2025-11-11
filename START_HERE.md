# 🚀 Quick Start Guide - EduBridge Project

## Starting the Complete Project

### Option 1: Windows (Recommended)
Double-click on `start-servers.bat` or run:
```cmd
start-servers.bat
```

### Option 2: Linux/Mac/Git Bash
```bash
chmod +x start-servers.sh
./start-servers.sh
```

### Option 3: Manual Start (Both Platforms)

#### Terminal 1 - RAG API Server:
```bash
cd pythonApi
python start_server.py
```

#### Terminal 2 - Next.js Frontend:
```bash
pnpm run dev
# or
npm run dev
```

---

## 🌐 Access Points

Once started, you can access:

| Service | URL | Description |
|---------|-----|-------------|
| **Next.js Frontend** | http://localhost:3000 | Main application |
| **RAG API** | http://localhost:8000 | Backend API |
| **API Documentation** | http://localhost:8000/docs | Interactive Swagger UI |
| **Qdrant Dashboard** | http://localhost:9333/dashboard | Vector database UI |
| **Redis** | localhost:9379 | Cache (no UI) |

---

## ✅ Prerequisites

Before starting, ensure you have:

- ✅ **Docker** running (for Qdrant & Redis)
- ✅ **Python 3.8+** installed
- ✅ **Node.js 18+** installed
- ✅ **pnpm** or **npm** installed

### First Time Setup:

1. **Start Docker containers:**
   ```bash
   cd pythonApi
   docker-compose up -d
   ```

2. **Install Python dependencies:**
   ```bash
   cd pythonApi
   pip install -r requirements.txt
   ```

3. **Install Node.js dependencies:**
   ```bash
   pnpm install
   # or
   npm install
   ```

4. **Configure environment:**
   - Copy `pythonApi/.env.example` to `pythonApi/.env`
   - Add your `GROQ_API_KEY` to the `.env` file

---

## 🧪 Testing the RAG API

### Quick Health Check:
```bash
curl http://localhost:8000/health
```

### Interactive Testing:
Visit http://localhost:8000/docs and use the Swagger UI to test all endpoints.

### Example API Calls:

**Query the RAG:**
```bash
curl -X POST "http://localhost:8000/query" \
  -H "Content-Type: application/json" \
  -d '{"question": "What is machine learning?"}'
```

**Generate Flashcards:**
```bash
curl -X POST "http://localhost:8000/generate-flashcards" \
  -H "Content-Type: application/json" \
  -d '{"topic": "Python", "num_cards": 5}'
```

---

## 🛑 Stopping Servers

- **Windows**: Close the command windows or press Ctrl+C in each
- **Linux/Mac**: Press Ctrl+C in the terminal running the script
- **Docker**: `cd pythonApi && docker-compose down`

---

## 📊 Monitoring

- **API Logs**: Check the terminal running `start_server.py`
- **Frontend Logs**: Check the terminal running `pnpm run dev`
- **Qdrant Logs**: `docker logs qdrant`
- **Redis Logs**: `docker logs redis`

---

## 🔧 Troubleshooting

### Port Already in Use:
```bash
# Windows
netstat -ano | findstr :8000
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :8000
lsof -i :3000
```

### Docker Issues:
```bash
cd pythonApi
docker-compose down
docker-compose up -d
```

### Python Issues:
```bash
cd pythonApi
pip install -r requirements.txt --force-reinstall
```

---

For detailed documentation, see:
- **RAG API**: `pythonApi/README_IMPROVED.md`
- **Project Status**: `pythonApi/STATUS.md`
- **Port Configuration**: `pythonApi/PORT_REFERENCE.md`
