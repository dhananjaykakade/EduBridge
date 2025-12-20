#!/bin/bash

echo "======================================================================"
echo "🚀 Starting EduBridge Project - RAG API + Frontend"
echo "======================================================================"
echo ""

# Check if Python is available
if command -v python &> /dev/null || command -v python3 &> /dev/null; then
    PYTHON_CMD=$(command -v python || command -v python3)
    echo "[1/2] Starting RAG API Server on port 8000..."
    cd pythonApi
    $PYTHON_CMD start_server.py &
    RAG_PID=$!
    cd ..
    sleep 3
else
    echo "❌ Python not found! Please install Python."
    exit 1
fi

# Check if pnpm/npm is available
if command -v pnpm &> /dev/null; then
    echo "[2/2] Starting Next.js Frontend with pnpm on port 3000..."
    pnpm run dev &
    NEXT_PID=$!
elif command -v npm &> /dev/null; then
    echo "[2/2] Starting Next.js Frontend with npm on port 3000..."
    npm run dev &
    NEXT_PID=$!
else
    echo "❌ npm/pnpm not found! Please install Node.js."
    kill $RAG_PID
    exit 1
fi

echo ""
echo "======================================================================"
echo "✅ Servers are starting..."
echo "======================================================================"
echo ""
echo "📡 RAG API Server: http://localhost:8000"
echo "📖 API Docs:       http://localhost:8000/docs"
echo "🗄️  Qdrant UI:      http://localhost:9333/dashboard"
echo ""
echo "🌐 Next.js App:    http://localhost:3000"
echo ""
echo "======================================================================"
echo "Press Ctrl+C to stop all servers"
echo "======================================================================"

# Wait for both processes
wait
