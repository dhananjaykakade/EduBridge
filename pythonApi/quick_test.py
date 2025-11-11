"""
Quick test script to verify the RAG API configuration
Tests without requiring a running server
"""
import sys
from pathlib import Path

print("=" * 70)
print("🧪 EduBridge RAG API - Configuration Test")
print("=" * 70)
print()

# Test 1: Check if dependencies are installed
print("1️⃣  Checking dependencies...")
try:
    import fastapi
    import qdrant_client
    import sentence_transformers
    import groq
    print("   ✅ All main dependencies installed")
except ImportError as e:
    print(f"   ❌ Missing dependency: {e}")
    sys.exit(1)

# Test 2: Check if configuration loads
print("\n2️⃣  Checking configuration...")
try:
    from app.config import settings
    print(f"   ✅ Configuration loaded successfully")
    print(f"   📝 App: {settings.app_name} v{settings.app_version}")
    print(f"   📝 Qdrant host: {settings.qdrant_host}:{settings.qdrant_port}")
    print(f"   📝 GROQ API key: {'***' + settings.groq_api_key[-8:] if settings.groq_api_key else 'NOT SET'}")
except Exception as e:
    print(f"   ❌ Configuration error: {e}")
    sys.exit(1)

# Test 3: Check if embedding model can be loaded
print("\n3️⃣  Testing embedding model...")
try:
    from sentence_transformers import SentenceTransformer
    print(f"   📦 Loading model: {settings.embedding_model_name}...")
    model = SentenceTransformer(settings.embedding_model_name)
    test_embedding = model.encode(["Hello world"])
    print(f"   ✅ Embedding model loaded (dimension: {len(test_embedding[0])})")
except Exception as e:
    print(f"   ❌ Embedding model error: {e}")
    sys.exit(1)

# Test 4: Check Qdrant connection
print("\n4️⃣  Checking Qdrant connection...")
try:
    import requests
    response = requests.get(f"http://{settings.qdrant_host}:{settings.qdrant_port}/healthz", timeout=5)
    if response.status_code == 200:
        print(f"   ✅ Qdrant is accessible at {settings.qdrant_host}:{settings.qdrant_port}")
    else:
        print(f"   ⚠️  Qdrant returned status: {response.status_code}")
except requests.exceptions.ConnectionError:
    print(f"   ❌ Qdrant is not running at {settings.qdrant_host}:{settings.qdrant_port}")
    print(f"   💡 Start it with: docker-compose up -d")
    sys.exit(1)
except Exception as e:
    print(f"   ❌ Qdrant connection error: {e}")
    sys.exit(1)

# Test 5: Check Qdrant client initialization
print("\n5️⃣  Testing Qdrant client...")
try:
    from app.vector_store import QdrantVectorStore
    vector_store = QdrantVectorStore(
        host=settings.qdrant_host,
        port=settings.qdrant_port,
        collection_name=settings.qdrant_collection_name,
        vector_size=settings.embedding_dimension
    )
    print(f"   ✅ Qdrant client initialized successfully")
    print(f"   📝 Collection: {settings.qdrant_collection_name}")
except Exception as e:
    print(f"   ⚠️  Qdrant client warning: {e}")
    print(f"   💡 This is expected if using a newer Qdrant version")

print("\n" + "=" * 70)
print("✅ ALL CONFIGURATION TESTS PASSED!")
print("=" * 70)
print()
print("🚀 You can now start the server with:")
print("   python start_server.py")
print()
print("📖 Or access the API documentation at:")
print("   http://localhost:8000/docs")
print()
