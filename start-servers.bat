@echo off
echo ======================================================================
echo Starting EduBridge Project - RAG API + Frontend
echo ======================================================================
echo.

REM Start RAG API Server
echo [1/2] Starting RAG API Server on port 8000...
start "RAG API Server" cmd /k "cd /d "%~dp0pythonApi" && python start_server.py"
timeout /t 3 /nobreak >nul

REM Start Next.js Frontend
echo [2/2] Starting Next.js Frontend on port 3000...
start "Next.js Frontend" cmd /k "cd /d "%~dp0" && pnpm run dev"

echo.
echo ======================================================================
echo Servers are starting in separate windows...
echo ======================================================================
echo.
echo RAG API Server: http://localhost:8000
echo API Docs:       http://localhost:8000/docs
echo Qdrant UI:      http://localhost:9333/dashboard
echo.
echo Next.js App:    http://localhost:3000
echo.
echo ======================================================================
echo Press any key to close this window (servers will keep running)
pause >nul
