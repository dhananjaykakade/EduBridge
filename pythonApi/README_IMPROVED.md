# EduBridge RAG API - Improved Version

## 🚀 What's New in v2.0

### Major Improvements

1. **Production-Ready Vector Database**
   - Replaced file-based FAISS with **Qdrant** vector database
   - Persistent storage across restarts
   - Better scalability and performance
   - Docker-containerized for easy deployment

2. **Better Code Architecture**
   - Modular design with separate concerns
   - Proper configuration management
   - Comprehensive error handling
   - Professional logging system

3. **Enhanced Features**
   - Source filtering in queries
   - Better text extraction and chunking
   - Improved flashcard generation
   - Document source management

4. **Docker Support**
   - Complete Docker Compose setup
   - Easy cross-platform deployment
   - Isolated database container

## 📋 Prerequisites

- Python 3.11+
- Docker & Docker Compose
- Groq API Key (get from [console.groq.com](https://console.groq.com/keys))

## 🛠️ Setup Instructions

### Step 1: Clone and Navigate

```bash
cd pythonApi
```

### Step 2: Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env and add your Groq API key
# GROQ_API_KEY=your_actual_api_key_here
```

### Step 3: Start Qdrant Database

```bash
# Start Qdrant using Docker Compose
docker-compose up -d

# Check if Qdrant is running
docker-compose ps

# View Qdrant logs
docker-compose logs -f qdrant
```

The Qdrant dashboard will be available at: http://localhost:9333/dashboard

### Step 4: Install Python Dependencies

#### Option A: Using venv (Recommended)

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Option B: Using conda

```bash
conda create -n edubridge python=3.11
conda activate edubridge
pip install -r requirements.txt
```

### Step 5: Run the API

```bash
# Make sure Qdrant is running first!
docker-compose ps

# Start the API server
python start_server.py

# Or directly with uvicorn
uvicorn app.main_improved:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at:
- **API**: http://localhost:8000
- **Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 📚 API Usage Examples

### 1. Check System Health

```bash
curl http://localhost:8000/health
```

### 2. Ingest a PDF

```bash
curl -X POST "http://localhost:8000/ingest/pdf" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@your_document.pdf"
```

### 3. Ingest from URL

```bash
curl -X POST "http://localhost:8000/ingest/url" \
  -H "Content-Type: application/json" \
  -d '{
    "urls": ["https://example.com/article"],
    "source_name": "Example Article"
  }'
```

### 4. Query the System

```bash
curl -X POST "http://localhost:8000/query" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is machine learning?",
    "top_k": 5
  }'
```

### 5. Generate Flashcards

```bash
curl -X POST "http://localhost:8000/generate-flashcards" \
  -H "Content-Type: application/json" \
  -d '{
    "count": 10,
    "style": "question_answer"
  }'
```

### 6. Get System Status

```bash
curl http://localhost:8000/status
```

### 7. Delete a Source

```bash
curl -X DELETE "http://localhost:8000/sources/document.pdf"
```

### 8. Clear All Data

```bash
curl -X DELETE "http://localhost:8000/clear"
```

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart Qdrant
docker-compose restart qdrant

# Remove all data (WARNING: deletes everything!)
docker-compose down -v
```

## 📂 Project Structure

```
pythonApi/
├── app/
│   ├── main_improved.py     # New improved main application
│   ├── config.py            # Configuration management
│   ├── vector_store.py      # Qdrant vector store implementation
│   ├── logger.py            # Logging configuration
│   └── utils.py             # Utility functions
├── docker-compose.yml       # Docker services configuration
├── Dockerfile              # API container configuration
├── requirements.txt        # Python dependencies
├── .env.example           # Environment template
├── .env                   # Your actual environment (create this!)
├── start_server.py        # Server startup script
└── README_IMPROVED.md     # This file
```

## 🔧 Configuration Options

All configuration is done via `.env` file or environment variables.

Key settings:

| Variable | Description | Default |
|----------|-------------|---------|
| `GROQ_API_KEY` | Your Groq API key | **REQUIRED** |
| `QDRANT_HOST` | Qdrant server host | `localhost` |
| `QDRANT_PORT` | Qdrant REST API port | `9333` |
| `CHUNK_SIZE` | Text chunk size | `500` |
| `CHUNK_OVERLAP` | Overlap between chunks | `50` |
| `TOP_K_RESULTS` | Default retrieval count | `5` |

See `.env.example` for all available options.

## 🐛 Troubleshooting

### Qdrant Connection Issues

```bash
# Check if Qdrant is running
docker-compose ps

# Check Qdrant logs
docker-compose logs qdrant

# Restart Qdrant
docker-compose restart qdrant
```

### Port Already in Use

```bash
# Find process using port 8000
# Windows:
netstat -ano | findstr :8000
# Linux/Mac:
lsof -i :8000

# Kill the process or change API_PORT in .env
```

### Import Errors

```bash
# Make sure virtual environment is activated
# Reinstall dependencies
pip install --upgrade -r requirements.txt
```

## 📊 Monitoring

### Qdrant Dashboard

Access at: http://localhost:9333/dashboard

- View collections
- Check vector counts
- Monitor performance

### API Logs

Logs are written to:
- Console (INFO level)
- File: `logs/rag_api.log` (JSON format, DEBUG level)

### Health Endpoints

- `/health` - Quick health check
- `/status` - Detailed system status

## 🔒 Security Notes

- Never commit your `.env` file with real API keys
- In production, use proper secrets management
- Enable authentication/authorization (not included in this version)
- Use HTTPS in production
- Restrict CORS origins to your actual frontend domains

## 🚀 Production Deployment

### Using Docker

```bash
# Build the API container
docker build -t edubridge-rag-api .

# Run with docker-compose (recommended)
docker-compose up -d

# Or run separately
docker run -d \
  --name edubridge-api \
  --env-file .env \
  -p 8000:8000 \
  edubridge-rag-api
```

### Environment Variables in Production

Set these in your deployment platform:
- All variables from `.env.example`
- Set `DEBUG=false`
- Set `LOG_LEVEL=WARNING` or `ERROR`
- Configure proper `CORS_ORIGINS`

## 📝 Migration from Old Version

If you're migrating from the old FAISS-based version:

1. Your old `faiss_index.faiss` and `faiss_index_meta.pkl` files are no longer used
2. You'll need to re-ingest all documents into Qdrant
3. Update your frontend code to use the new API response formats (minor changes)
4. The new system is more reliable and production-ready

## 🤝 Contributing

When contributing improvements:

1. Follow PEP 8 style guide
2. Add docstrings to new functions
3. Update this README if adding features
4. Test with Docker before submitting

## 📄 License

[Your License Here]

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check logs in `logs/rag_api.log`
- Review Qdrant dashboard
- Check Docker container logs

---

**Happy Coding! 🎓**
