#!/usr/bin/env python3
"""
Setup and installation script for EduBridge RAG API
"""
import sys
import subprocess
import os
from pathlib import Path


def print_banner():
    print("\n" + "=" * 70)
    print("🎓 EduBridge RAG API - Setup Script")
    print("=" * 70 + "\n")


def check_python_version():
    """Check if Python version is compatible"""
    print("🔍 Checking Python version...")
    version = sys.version_info
    
    if version.major < 3 or (version.major == 3 and version.minor < 11):
        print(f"❌ Python {version.major}.{version.minor} detected")
        print("⚠️  Python 3.11+ is required")
        return False
    
    print(f"✅ Python {version.major}.{version.minor}.{version.micro} OK")
    return True


def check_docker():
    """Check if Docker is installed and running"""
    print("\n🔍 Checking Docker installation...")
    
    try:
        result = subprocess.run(
            ["docker", "--version"],
            capture_output=True,
            text=True,
            check=True
        )
        print(f"✅ Docker found: {result.stdout.strip()}")
        
        # Check if Docker is running
        result = subprocess.run(
            ["docker", "ps"],
            capture_output=True,
            text=True,
            check=True
        )
        print("✅ Docker daemon is running")
        return True
        
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ Docker not found or not running")
        print("📝 Please install Docker from: https://www.docker.com/get-started")
        return False


def setup_env_file():
    """Create .env file from template"""
    print("\n🔍 Setting up environment configuration...")
    
    env_file = Path(".env")
    example_file = Path(".env.example")
    
    if env_file.exists():
        print("⚠️  .env file already exists")
        response = input("Do you want to overwrite it? (y/N): ")
        if response.lower() != 'y':
            print("📝 Keeping existing .env file")
            return True
    
    if not example_file.exists():
        print("❌ .env.example not found!")
        return False
    
    # Copy template
    import shutil
    shutil.copy(example_file, env_file)
    
    print("✅ Created .env file from template")
    print("\n📝 IMPORTANT: Edit .env file and add your GROQ_API_KEY")
    print("   Get API key from: https://console.groq.com/keys")
    
    return True


def install_dependencies():
    """Install Python dependencies"""
    print("\n🔍 Installing Python dependencies...")
    print("   This may take a few minutes...")
    
    try:
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "--upgrade", "pip"],
            check=True,
            capture_output=True
        )
        
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "-r", "requirements.txt"],
            check=True
        )
        
        print("✅ All dependencies installed successfully")
        return True
        
    except subprocess.CalledProcessError as e:
        print("❌ Failed to install dependencies")
        print(f"   Error: {e}")
        return False


def start_qdrant():
    """Start Qdrant using Docker Compose"""
    print("\n🔍 Starting Qdrant vector database...")
    
    try:
        # Check if docker-compose.yml exists
        if not Path("docker-compose.yml").exists():
            print("❌ docker-compose.yml not found!")
            return False
        
        # Start services
        subprocess.run(
            ["docker-compose", "up", "-d"],
            check=True
        )
        
        print("✅ Qdrant started successfully")
        print("📊 Qdrant dashboard: http://localhost:6333/dashboard")
        return True
        
    except subprocess.CalledProcessError as e:
        print("❌ Failed to start Qdrant")
        print(f"   Error: {e}")
        print("\n📝 Try starting manually:")
        print("   docker-compose up -d")
        return False


def create_directories():
    """Create necessary directories"""
    print("\n🔍 Creating necessary directories...")
    
    dirs = ["logs", "data"]
    for dir_name in dirs:
        path = Path(dir_name)
        path.mkdir(exist_ok=True)
        print(f"✅ Created {dir_name}/ directory")
    
    return True


def print_next_steps():
    """Print next steps for user"""
    print("\n" + "=" * 70)
    print("✨ Setup Complete!")
    print("=" * 70)
    print("\n📝 Next Steps:")
    print("\n1. Edit your .env file and add your GROQ_API_KEY:")
    print("   - Get key from: https://console.groq.com/keys")
    print("   - Add to .env: GROQ_API_KEY=your_key_here")
    
    print("\n2. Verify Qdrant is running:")
    print("   docker-compose ps")
    
    print("\n3. Start the API server:")
    print("   python start_server.py")
    
    print("\n4. Test the API:")
    print("   Visit: http://localhost:8000/docs")
    
    print("\n" + "=" * 70)
    print("📖 For more information, see: README_IMPROVED.md")
    print("=" * 70 + "\n")


def main():
    print_banner()
    
    # Check Python version
    if not check_python_version():
        print("\n❌ Setup failed: Python version incompatible")
        sys.exit(1)
    
    # Check Docker
    docker_ok = check_docker()
    if not docker_ok:
        print("\n⚠️  Docker not available. You'll need to install and start it manually.")
        response = input("Continue anyway? (y/N): ")
        if response.lower() != 'y':
            sys.exit(1)
    
    # Create directories
    create_directories()
    
    # Setup environment file
    if not setup_env_file():
        print("\n❌ Setup failed: Could not create .env file")
        sys.exit(1)
    
    # Install dependencies
    print("\n⚠️  About to install Python dependencies...")
    response = input("Continue with pip install? (Y/n): ")
    if response.lower() != 'n':
        if not install_dependencies():
            print("\n❌ Setup failed: Could not install dependencies")
            sys.exit(1)
    else:
        print("📝 Skipped dependency installation")
        print("   Install manually with: pip install -r requirements.txt")
    
    # Start Qdrant
    if docker_ok:
        print("\n⚠️  About to start Qdrant using Docker Compose...")
        response = input("Continue? (Y/n): ")
        if response.lower() != 'n':
            start_qdrant()
        else:
            print("📝 Skipped Qdrant startup")
            print("   Start manually with: docker-compose up -d")
    
    # Print next steps
    print_next_steps()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Setup cancelled by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {e}")
        sys.exit(1)
