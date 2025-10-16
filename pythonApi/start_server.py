#!/usr/bin/env python3
"""
Script to start the RAG API server with proper configuration
Improved version with Qdrant vector database
"""
import uvicorn
import sys
import os
from pathlib import Path

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def check_environment():
    """Check if required environment variables are set"""
    env_file = Path(".env")
    
    if not env_file.exists():
        print("⚠️  WARNING: .env file not found!")
        print("📝 Please create .env file from .env.example")
        print("   Copy .env.example to .env and fill in your GROQ_API_KEY")
        return False
    
    # Check if GROQ_API_KEY is set
    from dotenv import load_dotenv
    load_dotenv()
    
    if not os.getenv("GROQ_API_KEY"):
        print("⚠️  WARNING: GROQ_API_KEY not set in .env file!")
        print("📝 Please add your Groq API key to the .env file")
        return False
    
    return True

def check_qdrant():
    """Check if Qdrant is running"""
    import requests
    try:
        response = requests.get("http://localhost:9333/healthz", timeout=2)
        if response.status_code == 200:
            print("✅ Qdrant is running")
            return True
        else:
            print("⚠️  Qdrant is not responding correctly")
            return False
    except requests.exceptions.RequestException:
        print("❌ Qdrant is not running!")
        print("📝 Please start Qdrant using: docker-compose up -d")
        return False

if __name__ == "__main__":
    print("=" * 70)
    print("🚀 EduBridge RAG API Server - Improved Version 2.0")
    print("=" * 70)
    
    # Check environment
    print("\n🔍 Checking environment configuration...")
    if not check_environment():
        print("\n❌ Environment check failed. Please fix the issues above.")
        sys.exit(1)
    
    print("✅ Environment configuration OK")
    
    # Check Qdrant
    print("\n🔍 Checking Qdrant vector database...")
    if not check_qdrant():
        print("\n❌ Qdrant check failed.")
        print("\n📝 To start Qdrant, run:")
        print("   docker-compose up -d")
        
        response = input("\nDo you want to continue anyway? (y/N): ")
        if response.lower() != 'y':
            sys.exit(1)
    
    print("\n" + "=" * 70)
    print("🌐 Server Information:")
    print("=" * 70)
    print(f"  API URL:        http://127.0.0.1:8000")
    print(f"  Documentation:  http://127.0.0.1:8000/docs")
    print(f"  Health Check:   http://127.0.0.1:8000/health")
    print(f"  Status:         http://127.0.0.1:8000/status")
    print("=" * 70)
    print("\n🔧 Using improved main application (app.main_improved)")
    print("📊 Press Ctrl+C to stop the server")
    print("=" * 70 + "\n")
    
    try:
        uvicorn.run(
            "app.main_improved:app",  # Use the improved version
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n\n" + "=" * 70)
        print("👋 Server stopped by user")
        print("=" * 70)
    except Exception as e:
        print(f"\n\n❌ Error starting server: {e}")
        print("\n📝 Troubleshooting tips:")
        print("  1. Make sure all dependencies are installed: pip install -r requirements.txt")
        print("  2. Check if Qdrant is running: docker-compose ps")
        print("  3. Verify your .env file has correct configuration")
        print("  4. Check logs in logs/rag_api.log for more details")
        sys.exit(1)
