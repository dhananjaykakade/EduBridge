@echo off
REM ==============================================================================
REM Local Docker Build and Test Script for EduBridge
REM ==============================================================================

echo ========================================
echo EduBridge Local Docker Build
echo ========================================
echo.

REM Colors (Windows 10+)
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "NC=[0m"

REM Check if Docker is running
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo %RED%Docker is not running. Please start Docker Desktop first.%NC%
    exit /b 1
)

echo %GREEN%✓ Docker is running%NC%
echo.

REM Check if .env.local exists
if not exist .env.local (
    echo %YELLOW%⚠ .env.local not found%NC%
    echo Creating .env.local from .env.example...
    if exist .env.example (
        copy .env.example .env.local
        echo %GREEN%✓ Created .env.local - please edit it with your API keys%NC%
        echo.
        pause
    ) else (
        echo %RED%❌ .env.example not found. Please create .env.local manually.%NC%
        exit /b 1
    )
)

echo %GREEN%✓ Environment file exists%NC%
echo.

REM Update pnpm lockfile
echo 📦 Updating pnpm lockfile...
call pnpm install
if %ERRORLEVEL% NEQ 0 (
    echo %RED%❌ Failed to update dependencies%NC%
    exit /b 1
)
echo %GREEN%✓ Dependencies updated%NC%
echo.

REM Stop existing containers
echo 🛑 Stopping existing containers...
docker-compose -f docker-compose.local.yml down
echo.

REM Build images
echo 🔨 Building Docker images (this may take a few minutes)...
docker-compose -f docker-compose.local.yml build --no-cache
if %ERRORLEVEL% NEQ 0 (
    echo %RED%❌ Build failed%NC%
    exit /b 1
)
echo %GREEN%✓ Build successful%NC%
echo.

REM Start services
echo 🚀 Starting services...
docker-compose -f docker-compose.local.yml up -d
if %ERRORLEVEL% NEQ 0 (
    echo %RED%❌ Failed to start services%NC%
    exit /b 1
)
echo.

REM Wait for services to be healthy
echo ⏳ Waiting for services to be healthy...
timeout /t 10 /nobreak >nul

REM Check service health
echo.
echo 🏥 Service Health Status:
echo ========================================
docker-compose -f docker-compose.local.yml ps
echo.

REM Display access URLs
echo.
echo %GREEN%✨ Services are running!%NC%
echo.
echo 📍 Access URLs:
echo    Frontend:        http://localhost:3000
echo    RAG API:         http://localhost:8000
echo    API Docs:        http://localhost:8000/docs
echo    PostgreSQL:      localhost:5432
echo    Qdrant:          http://localhost:6333/dashboard
echo    Redis:           localhost:6379
echo.
echo 📊 View logs:
echo    docker-compose -f docker-compose.local.yml logs -f
echo.
echo 🛑 Stop services:
echo    docker-compose -f docker-compose.local.yml down
echo.
echo 🧹 Clean up (remove volumes):
echo    docker-compose -f docker-compose.local.yml down -v
echo.

REM Open browser
choice /C YN /M "Open http://localhost:3000 in browser"
if %ERRORLEVEL% EQU 1 (
    start http://localhost:3000
)

echo.
echo %GREEN%Build and deployment complete!%NC%
