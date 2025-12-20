# Quick start script for Docker deployment (Windows PowerShell)

Write-Host "🐳 EduBridge Docker Deployment Setup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "   Visit: https://docs.docker.com/desktop/install/windows-install/"
    exit 1
}

# Check if Docker Compose is installed
try {
    $composeVersion = docker-compose --version
    Write-Host "✅ Docker Compose found: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose is not installed." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env from .env.docker template..." -ForegroundColor Yellow
    Copy-Item .env.docker .env
    Write-Host "⚠️  IMPORTANT: Edit .env file with your actual values before starting!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Required values to set:"
    Write-Host "  - JWT_SECRET (generate with PowerShell command below)"
    Write-Host "  - GROQ_API_KEY"
    Write-Host "  - POSTGRES_PASSWORD"
    Write-Host "  - REDIS_PASSWORD"
    Write-Host ""
    Write-Host "Generate JWT_SECRET with:" -ForegroundColor Cyan
    Write-Host '  $bytes = New-Object byte[] 64; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [System.BitConverter]::ToString($bytes).Replace("-","").ToLower()' -ForegroundColor Gray
    Write-Host ""
    $continue = Read-Host "Press Enter to continue, or Ctrl+C to exit and edit .env manually"
}

Write-Host ""
Write-Host "🔍 Validating environment variables..." -ForegroundColor Yellow

# Check critical env vars
$envContent = Get-Content .env -Raw
if ($envContent -match "your-supabase-anon-key" -or $envContent -match "change-this-password") {
    Write-Host "⚠️  WARNING: You're using default/placeholder values in .env" -ForegroundColor Yellow
    Write-Host "   Please update all placeholders before deployment!" -ForegroundColor Yellow
    Write-Host ""
    $response = Read-Host "Continue anyway? (y/N)"
    if ($response -ne 'y' -and $response -ne 'Y') {
        Write-Host "Deployment cancelled. Please update .env and try again." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🏗️  Building Docker images..." -ForegroundColor Cyan
docker-compose build

Write-Host ""
Write-Host "🚀 Starting services..." -ForegroundColor Green
docker-compose up -d

Write-Host ""
Write-Host "⏳ Waiting for services to be healthy..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
Write-Host ""
Write-Host "📊 Service Status:" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "🔍 Health Checks:" -ForegroundColor Cyan

# Check frontend
try {
    $null = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Frontend: http://localhost:3000" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Frontend: Starting... (check logs with: docker-compose logs frontend)" -ForegroundColor Yellow
}

# Check RAG API
try {
    $null = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ RAG API: http://localhost:8000" -ForegroundColor Green
} catch {
    Write-Host "⚠️  RAG API: Starting... (check logs with: docker-compose logs rag-api)" -ForegroundColor Yellow
}

# Check PostgreSQL
try {
    docker-compose exec -T postgres pg_isready -U edubridge 2>&1 | Out-Null
    Write-Host "✅ PostgreSQL: localhost:5432" -ForegroundColor Green
} catch {
    Write-Host "⚠️  PostgreSQL: Starting..." -ForegroundColor Yellow
}

# Check Redis
try {
    docker-compose exec -T redis redis-cli ping 2>&1 | Out-Null
    Write-Host "✅ Redis: localhost:6379" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Redis: Starting..." -ForegroundColor Yellow
}

# Check Qdrant
try {
    $null = Invoke-WebRequest -Uri "http://localhost:6333/healthz" -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Qdrant: http://localhost:6333" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Qdrant: Starting..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✨ Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Access your application:" -ForegroundColor Cyan
Write-Host "   Frontend:         http://localhost:3000"
Write-Host "   RAG API:          http://localhost:8000"
Write-Host "   API Docs:         http://localhost:8000/docs"
Write-Host "   Qdrant Dashboard: http://localhost:6333/dashboard"
Write-Host ""
Write-Host "📝 Useful commands:" -ForegroundColor Cyan
Write-Host "   View logs:       docker-compose logs -f"
Write-Host "   Stop services:   docker-compose down"
Write-Host "   Restart:         docker-compose restart"
Write-Host "   Check status:    docker-compose ps"
Write-Host ""
Write-Host "📚 See DOCKER_DEPLOYMENT.md for more information" -ForegroundColor Gray
