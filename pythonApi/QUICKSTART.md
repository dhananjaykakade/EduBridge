# 🚀 Quick Start Guide - EduBridge RAG API v2.0

Get up and running in 5 minutes!

## Prerequisites

- ✅ Python 3.11+
- ✅ Docker Desktop installed and running
- ✅ Groq API Key ([Get one free](https://console.groq.com/keys))

## Step 1: Clone & Navigate (10 seconds)

```bash
cd pythonApi
```

## Step 2: Automated Setup (2-3 minutes)

```bash
# Run the automated setup script
python setup.py
```

This will:
- ✅ Check your Python version
- ✅ Check Docker installation
- ✅ Create `.env` file from template
- ✅ Install Python dependencies
- ✅ Start Qdrant database

## Step 3: Add API Key (30 seconds)

Edit the `.env` file and add your Groq API key:

```bash
# Open .env in your editor
# Add your key:
GROQ_API_KEY=gsk_your_actual_api_key_here
```

## Step 4: Start the Server (10 seconds)

```bash
python start_server.py
```

You should see:
```
🚀 EduBridge RAG API Server - Improved Version 2.0
✅ Environment configuration OK
✅ Qdrant is running
🌐 Server Information:
  API URL:        http://127.0.0.1:8000
  Documentation:  http://127.0.0.1:8000/docs
```

## Step 5: Test It! (1 minute)

Open a new terminal and run:

```bash
python test_api.py
```

This will test all endpoints and verify everything works.

## 🎉 That's It!

Your RAG API is now running!

### What's Next?

1. **Try the Interactive Docs**
   - Visit: http://localhost:8000/docs
   - Test endpoints directly in your browser

2. **Ingest Some Documents**
   ```bash
   curl -X POST "http://localhost:8000/ingest/url" \
     -H "Content-Type: application/json" \
     -d '{"urls": ["https://en.wikipedia.org/wiki/Python_(programming_language)"]}'
   ```

3. **Ask a Question**
   ```bash
   curl -X POST "http://localhost:8000/query" \
     -H "Content-Type: application/json" \
     -d '{"query": "What is Python?"}'
   ```

## 🆘 Troubleshooting

### "Qdrant is not running"
```bash
docker-compose up -d
docker-compose ps
```

### "GROQ_API_KEY not set"
Check your `.env` file has the correct API key

### "Port 8000 already in use"
```bash
# Find and kill the process
# Windows:
netstat -ano | findstr :8000
# Linux/Mac:
lsof -i :8000
```

### Still stuck?
Check the detailed guide: `README_IMPROVED.md`

## 📖 More Information

- **Full Documentation**: `README_IMPROVED.md`
- **All Changes**: `IMPROVEMENTS.md`
- **API Docs**: http://localhost:8000/docs
- **Qdrant Dashboard**: http://localhost:9333/dashboard

---

**Happy Coding! 🎓**
