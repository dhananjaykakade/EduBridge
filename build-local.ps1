#!/usr/bin/env pwsh
# ==============================================================================
# Local Docker Build and Test Script for Windows
# ==============================================================================
# This script builds and tests the Docker setup locally before production
# ==============================================================================

$ErrorActionPreference = "Stop"

Write-Host "🚀 EduBridge Local Docker Build" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Colors
function Write-Success { Write-Host $args -ForegroundColor Green }
function Write-Error { Write-Host $args -ForegroundColor Red }
function Write-Warning { Write-Host $args -ForegroundColor Yellow }
function Write-Info { Write-Host $args -ForegroundColor Cyan }

# Check Docker
Write-Info "🔍 Checking Docker..."
try {
    docker version | Out-Null
    Write-Success "✅ Docker is running"
} catch {
    Write-Error "❌ Docker is not running. Please start Docker Desktop."
    exit 1
}

# Check Docker Compose
try {
    docker-compose version | Out-Null
    Write-Success "✅ Docker Compose is available"
} catch {
    Write-Error "❌ Docker Compose is not available"
    exit 1
}

# Check .env file
Write-Info "`n📋 Checking environment file..."
if (Test-Path ".env") {
    Write-Success "✅ .env file found"
} else {
    Write-Warning "⚠️  .env file not found. Creating from template..."
    Copy-Item ".env.docker" ".env"
    Write-Warning "⚠️  Please update .env with your actual values"
    Write-Warning "    Continuing with default values for local testing..."
}

# Create required directories
Write-Info "`n📁 Creating required directories..."
$dirs = @("logs", "uploads", "pythonApi/logs", "ssl")
foreach ($dir in $dirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Success "   Created: $dir"
    }
}

# Stop existing containers
Write-Info "`n🛑 Stopping existing containers (if any)..."
docker-compose -f docker-compose.local.yml down --remove-orphans 2>&1 | Out-Null

# Clean up old images (optional)
Write-Host "`nClean up old images? (y/N): " -NoNewline -ForegroundColor Yellow
$cleanup = Read-Host
if ($cleanup -eq "y" -or $cleanup -eq "Y") {
    Write-Info "🧹 Removing old images..."
    docker-compose -f docker-compose.local.yml down --rmi all -v 2>&1 | Out-Null
    Write-Success "✅ Cleaned up old images and volumes"
}

# Build images
Write-Info "`n🔨 Building Docker images..."
Write-Info "   This may take 5-10 minutes on first build..."
Write-Host ""

try {
    docker-compose -f docker-compose.local.yml build --no-cache
    Write-Success "`n✅ Build completed successfully"
} catch {
    Write-Error "`n❌ Build failed. Check the error messages above."
    exit 1
}

# Start services
Write-Info "`n🚀 Starting services..."
try {
    docker-compose -f docker-compose.local.yml up -d
    Write-Success "✅ Services started"
} catch {
    Write-Error "❌ Failed to start services"
    exit 1
}

# Wait for services to be healthy
Write-Info "`n⏳ Waiting for services to be healthy..."
Write-Info "   This may take 1-2 minutes..."
Write-Host ""

$timeout = 180  # 3 minutes
$elapsed = 0
$interval = 5

while ($elapsed -lt $timeout) {
    Start-Sleep -Seconds $interval
    $elapsed += $interval
    
    $status = docker-compose -f docker-compose.local.yml ps --format json | ConvertFrom-Json
    $allHealthy = $true
    
    foreach ($service in $status) {
        $health = $service.Health
        if ($health -and $health -ne "healthy") {
            $allHealthy = $false
            break
        }
    }
    
    if ($allHealthy) {
        Write-Success "✅ All services are healthy!"
        break
    }
    
    Write-Host "   Waiting... ($elapsed/$timeout seconds)" -ForegroundColor Gray
}

if ($elapsed -ge $timeout) {
    Write-Warning "⚠️  Timeout waiting for services. Checking status..."
}

# Show service status
Write-Info "`n📊 Service Status:"
docker-compose -f docker-compose.local.yml ps

# Test endpoints
Write-Info "`n🧪 Testing endpoints..."

# Test Qdrant
try {
    $response = Invoke-WebRequest -Uri "http://localhost:6333/healthz" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Success "   ✅ Qdrant: Healthy"
    }
} catch {
    Write-Warning "   ⚠️  Qdrant: Not ready yet"
}

# Test RAG API
Start-Sleep -Seconds 2
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Success "   ✅ RAG API: Healthy"
    }
} catch {
    Write-Warning "   ⚠️  RAG API: Not ready yet"
}

# Test Frontend
Start-Sleep -Seconds 2
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Success "   ✅ Frontend: Healthy"
    }
} catch {
    Write-Warning "   ⚠️  Frontend: Not ready yet (may take longer)"
}

# Show logs for failed services
Write-Info "`n📋 Recent logs:"
docker-compose -f docker-compose.local.yml logs --tail=10

# Summary
Write-Host "`n" -NoNewline
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Success "🎉 Local build completed!"
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`n📍 Access Points:" -ForegroundColor Cyan
Write-Host "   Frontend:      http://localhost:3000" -ForegroundColor White
Write-Host "   RAG API:       http://localhost:8000" -ForegroundColor White
Write-Host "   API Docs:      http://localhost:8000/docs" -ForegroundColor White
Write-Host "   Qdrant UI:     http://localhost:6333/dashboard" -ForegroundColor White
Write-Host ""

Write-Host "📝 Useful Commands:" -ForegroundColor Cyan
Write-Host "   View logs:     docker-compose -f docker-compose.local.yml logs -f" -ForegroundColor Gray
Write-Host "   Stop all:      docker-compose -f docker-compose.local.yml down" -ForegroundColor Gray
Write-Host "   Restart:       docker-compose -f docker-compose.local.yml restart" -ForegroundColor Gray
Write-Host "   Status:        docker-compose -f docker-compose.local.yml ps" -ForegroundColor Gray
Write-Host ""

Write-Info "💡 Tip: If frontend takes time, check logs with:"
Write-Host "   docker-compose -f docker-compose.local.yml logs -f frontend" -ForegroundColor Gray
Write-Host ""
