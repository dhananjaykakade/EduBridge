# 🎓 EduBridge - AI-Powered Educational Platform

[![Next.js](https://img.shields.io/badge/Next.js-15.2.4-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> A comprehensive full-stack educational platform featuring anonymous student-teacher chat, RAG-powered AI assistance, intelligent flashcard generation, collaborative note sharing, and real-time study groups.

---

## 📚 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Docker Deployment](#-docker-deployment)
- [Environment Variables](#-environment-variables)
- [Development Guide](#-development-guide)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🎯 Core Features

#### 🔐 Authentication & Authorization
- **JWT-based authentication** with 7-day token expiry
- **Role-based access control** (Student/Teacher/Admin)
- **Supabase integration** for user management
- **Protected routes** with HOC pattern
- **Email verification** and password recovery

#### 💬 Real-Time Anonymous Chat
- **Socket.io** powered real-time messaging
- **Anonymous identity protection** for students
- **Subject-based chat rooms** (Mathematics, Science, English, etc.)
- **Teacher verification system** for student requests
- **Typing indicators** and presence tracking
- **Message history** and chat notifications

#### 🤖 RAG-Powered AI Assistant
- **Retrieval-Augmented Generation** (RAG) using Qdrant vector database
- **Groq LLM integration** for natural language understanding
- **Multi-model support** (Llama 3.3, Gemini, OpenAI)
- **Document ingestion** (PDF, TXT, DOC, DOCX)
- **Web scraping** for URL-based content
- **Source attribution** in AI responses
- **Context-aware** question answering

#### 🎴 AI Flashcard Generation
- **Automatic flashcard creation** from any topic
- **Customizable card count** (1-50 cards)
- **Difficulty levels** (Easy, Medium, Hard)
- **Interactive study mode** with flip animations
- **Progress tracking** and statistics
- **Export/Import** flashcard sets

#### 📝 Collaborative Notes System
- **Rich text editor** with Markdown support
- **Public/Private note sharing**
- **Subject categorization** and tagging
- **Search and filter** functionality
- **Cloudinary integration** for image uploads
- **Version history** and edit tracking

#### 👥 Study Groups
- **Create and join study groups** by subject
- **Group chat** and collaboration tools
- **Shared resources** and notes
- **Member management** and invitations
- **Activity feed** and notifications

#### 🎯 Student Dashboard
- **Personalized learning analytics**
- **Study progress tracking**
- **Recent activity feed**
- **Recommended content** based on subjects
- **Quick access** to chat, notes, and flashcards
- **Upcoming goals** and deadlines

#### 👨‍🏫 Teacher Dashboard
- **Student engagement metrics**
- **Active chat sessions** overview
- **Verification queue** for student requests
- **Teaching analytics** and insights
- **Resource management**
- **Student performance** tracking

### 🔧 Technical Features
- **Progressive Web App (PWA)** ready
- **Responsive design** (mobile, tablet, desktop)
- **Dark/Light theme** support
- **Real-time notifications**
- **Optimistic UI updates**
- **Error boundary** handling
- **SEO optimized**
- **Accessibility (a11y)** compliant

---

## 🏗️ Architecture

### Multi-Service Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                          │
│                   Next.js 15 + React 19 + TS                    │
└────────────┬────────────────────────────────────┬───────────────┘
             │                                    │
             │ HTTP/REST                          │ WebSocket
             │                                    │
┌────────────▼────────────────┐     ┌────────────▼──────────────┐
│   Next.js API Routes        │     │   Socket.io Server         │
│   /app/api/*                │     │   Real-time Chat           │
│                             │     │                            │
│  • /auth (login/register)   │     │  • Room management         │
│  • /users (profiles)        │     │  • Presence tracking       │
│  • /notes (CRUD)            │     │  • Message broadcasting    │
│  • /chat (metadata)         │     │  • Typing indicators       │
│  • /flashcards (management) │     └────────────────────────────┘
│  • /health (monitoring)     │
└────────────┬────────────────┘
             │
             │ PostgreSQL
             │
┌────────────▼────────────────┐     ┌─────────────────────────────┐
│   Supabase PostgreSQL       │     │   Python FastAPI RAG API    │
│   (Primary Database)        │     │   http://localhost:8000     │
│                             │     │                             │
│  • users table (auth)       │◄────┤  • /query (RAG Q&A)        │
│  • notes table              │     │  • /generate-flashcards     │
│  • chat_messages            │     │  • /ingest/pdf              │
│  • flashcard_sets           │     │  • /ingest/url              │
│  • study_groups             │     │  • /health                  │
└─────────────────────────────┘     └────────────┬────────────────┘
                                                  │
                                    ┌─────────────▼──────────────┐
                                    │   Qdrant Vector Database    │
                                    │   http://localhost:9333     │
                                    │                             │
                                    │  • Document embeddings      │
                                    │  • Semantic search          │
                                    │  • Similarity scoring       │
                                    └─────────────────────────────┘

                                    ┌─────────────────────────────┐
                                    │   Redis Cache               │
                                    │   localhost:9379            │
                                    │                             │
                                    │  • Query result caching     │
                                    │  • Session management       │
                                    │  • Rate limiting            │
                                    └─────────────────────────────┘
```

### Data Flow

1. **Authentication Flow**
   ```
   User → /api/auth/login → Supabase → JWT Token → LocalStorage → AuthContext
   ```

2. **Chat Flow**
   ```
   Student → Socket.io → Room:subject → Teacher → Verification → Chat Session
   ```

3. **RAG Query Flow**
   ```
   User Question → Next.js → Python API → Qdrant (retrieve) → Groq LLM → Response
   ```

4. **Note Sharing Flow**
   ```
   Create Note → Cloudinary (images) → Next.js API → Supabase → Feed Update
   ```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js** | 15.2.4 | React framework with App Router |
| **React** | 19 | UI library |
| **TypeScript** | 5 | Type-safe JavaScript |
| **Tailwind CSS** | 4.1.9 | Utility-first CSS framework |
| **shadcn/ui** | Latest | Accessible component library |
| **Radix UI** | Latest | Unstyled UI primitives |
| **Socket.io Client** | 4.8.1 | Real-time WebSocket client |
| **Lucide React** | 0.454.0 | Icon library |
| **Zod** | 3.25.67 | Schema validation |
| **React Hook Form** | 7.60.0 | Form management |
| **Next Themes** | 0.4.6 | Dark mode support |

### Backend (Next.js API)
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js API Routes** | 15.2.4 | Serverless API endpoints |
| **Supabase JS** | 2.38.0 | PostgreSQL client |
| **jsonwebtoken** | 9.0.2 | JWT authentication |
| **bcryptjs** | 2.4.3 | Password hashing |
| **Cloudinary** | 2.7.0 | Image CDN |
| **Socket.io** | 4.8.1 | WebSocket server |

### Python RAG API
| Technology | Version | Purpose |
|-----------|---------|---------|
| **FastAPI** | 0.115+ | Python web framework |
| **Qdrant Client** | 1.12+ | Vector database client |
| **Groq SDK** | 0.36.0 | LLM API client |
| **Sentence Transformers** | Latest | Text embeddings |
| **PyPDF2** | Latest | PDF text extraction |
| **BeautifulSoup4** | Latest | Web scraping |
| **Uvicorn** | Latest | ASGI server |
| **Pydantic** | 2.0+ | Data validation |

### Databases
| Database | Version | Purpose |
|---------|---------|---------|
| **PostgreSQL** (Supabase) | 15 | Primary relational database |
| **Qdrant** | 1.7.4 | Vector database for RAG |
| **Redis** | 7-alpine | Caching and sessions |

### DevOps & Deployment
| Tool | Purpose |
|------|---------|
| **Docker** | Containerization |
| **Docker Compose** | Multi-container orchestration |
| **Nginx** | Reverse proxy and SSL termination |
| **Let's Encrypt** | SSL certificates |
| **pnpm** | Fast package manager |

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have:
- ✅ **Node.js 18+** ([Download](https://nodejs.org/))
- ✅ **Python 3.11+** ([Download](https://www.python.org/))
- ✅ **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop/))
- ✅ **pnpm** (install: `npm install -g pnpm`)
- ✅ **Supabase account** ([Sign up](https://supabase.com/))
- ✅ **Groq API key** ([Get key](https://console.groq.com/keys))

### Installation (5 Minutes)

#### 1️⃣ Clone the Repository
```bash
git clone https://github.com/dhananjaykakade/EduBridge.git
cd EduBridge
```

#### 2️⃣ Install Frontend Dependencies
```bash
pnpm install
# or
npm install
```

#### 3️⃣ Configure Frontend Environment
```bash
# Copy example environment file
cp .env.example .env.local

# Edit .env.local with your credentials
nano .env.local  # or use any text editor
```

Required variables in `.env.local`:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT Secret (generate: openssl rand -base64 64)
JWT_SECRET=your-super-secret-jwt-key

# Optional: AI API Keys
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
GROQ_API_KEY=gsk_...

# Optional: Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset
```

#### 4️⃣ Setup Python RAG API
```bash
cd pythonApi

# Copy example environment file
cp .env.example .env

# Edit .env with your Groq API key
nano .env

# Install Python dependencies
pip install -r requirements.txt

cd ..
```

Required variables in `pythonApi/.env`:
```env
# Required
GROQ_API_KEY=gsk_your_groq_api_key

# Optional (with defaults)
QDRANT_HOST=localhost
QDRANT_PORT=9333
CHUNK_SIZE=500
TOP_K_RESULTS=5
```

#### 5️⃣ Start Docker Services
```bash
cd pythonApi
docker-compose up -d
cd ..
```

This starts:
- **Qdrant** (vector database) on ports 9333/9334
- **Redis** (cache) on port 9379

Verify Docker containers:
```bash
docker ps
```

#### 6️⃣ Run the Application

**Option A: Automated Start (Recommended)**
```bash
# Windows
start-servers.bat

# Linux/Mac/Git Bash
chmod +x start-servers.sh
./start-servers.sh
```

**Option B: Manual Start**

Terminal 1 - Python RAG API:
```bash
cd pythonApi
python start_server.py
```

Terminal 2 - Next.js Frontend:
```bash
pnpm dev
```

#### 7️⃣ Access the Application

Open your browser and navigate to:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Main application |
| **RAG API** | http://localhost:8000 | Backend API |
| **API Docs** | http://localhost:8000/docs | Interactive API documentation |
| **Qdrant Dashboard** | http://localhost:9333/dashboard | Vector database UI |

### First-Time Setup

1. **Create Account**: Navigate to http://localhost:3000/register
2. **Choose Role**: Select Student or Teacher
3. **Complete Profile**: Add subjects of interest
4. **Explore Features**:
   - Students: Go to `/student-dashboard`
   - Teachers: Go to `/teacher-dashboard`

---

## 📁 Project Structure

```
EduBridge/
├── 📂 app/                          # Next.js 15 App Router
│   ├── 📂 api/                      # API Routes (Backend)
│   │   ├── 📂 auth/                 # Authentication endpoints
│   │   │   ├── login/route.ts       # Login API
│   │   │   ├── register/route.ts    # Registration API
│   │   │   └── verify/route.ts      # JWT verification
│   │   ├── 📂 chat/                 # Chat metadata APIs
│   │   ├── 📂 flashcards/           # Flashcard CRUD
│   │   ├── 📂 notes/                # Notes management
│   │   ├── 📂 users/                # User profile APIs
│   │   ├── 📂 health/               # Health check endpoints
│   │   └── 📂 ws/                   # WebSocket endpoint
│   ├── 📂 admin/                    # Admin pages
│   │   └── health/page.tsx          # Health dashboard
│   ├── 📂 chat/                     # Chat pages
│   │   └── [subject]/page.tsx       # Subject-specific chat
│   ├── 📂 flashcards/               # Flashcard viewer
│   ├── 📂 notes/                    # Notes pages
│   ├── 📂 profile/                  # User profile
│   ├── 📂 student-dashboard/        # Student dashboard
│   ├── 📂 teacher-dashboard/        # Teacher dashboard
│   ├── 📂 students/                 # Student discovery
│   ├── 📂 study-groups/             # Study groups
│   ├── 📂 feed/                     # Activity feed
│   ├── 📂 goals/                    # Learning goals
│   ├── login/page.tsx               # Login page
│   ├── register/page.tsx            # Registration page
│   ├── layout.tsx                   # Root layout
│   └── page.tsx                     # Landing page
│
├── 📂 components/                   # React Components
│   ├── 📂 ui/                       # shadcn/ui components
│   │   ├── button.tsx               # Button component
│   │   ├── card.tsx                 # Card component
│   │   ├── dialog.tsx               # Dialog/Modal
│   │   └── ...                      # 40+ UI primitives
│   ├── 📂 hoc/                      # Higher-Order Components
│   │   └── withAuth.tsx             # Auth protection HOC
│   ├── 📂 auth/                     # Auth components
│   ├── login-form.tsx               # Login form
│   ├── register-form.tsx            # Registration form
│   ├── ChatInterface.tsx            # Chat UI
│   ├── FlashcardViewer.tsx          # Flashcard display
│   ├── health-dashboard.tsx         # System health monitor
│   ├── navbar.tsx                   # Navigation bar
│   └── ...                          # 30+ feature components
│
├── 📂 contexts/                     # React Context Providers
│   ├── AuthContext.tsx              # Authentication state
│   └── ThemeContext.tsx             # Dark/Light theme
│
├── 📂 hooks/                        # Custom React Hooks
│   ├── useAuth.ts                   # Auth hook
│   ├── useChat.ts                   # Chat logic
│   ├── useWebSocket.ts              # Socket.io hook
│   ├── useFlashcards.ts             # Flashcard state
│   └── use-toast.ts                 # Toast notifications
│
├── 📂 lib/                          # Utility Libraries
│   ├── supabase.ts                  # Supabase client
│   ├── supabaseClient.ts            # Browser client
│   ├── cloudinary.ts                # Cloudinary config
│   ├── websocket-server.ts          # Socket.io server
│   └── utils.ts                     # Helper functions
│
├── 📂 utils/                        # Utility Functions
│   └── auth.ts                      # Auth helpers
│
├── 📂 pythonApi/                    # Python RAG API Service
│   ├── 📂 app/                      # FastAPI application
│   │   ├── main_improved.py         # Main API endpoints
│   │   ├── vector_store.py          # Qdrant wrapper
│   │   ├── config.py                # Configuration
│   │   ├── logger.py                # Logging setup
│   │   └── utils.py                 # Text processing
│   ├── 📂 logs/                     # API logs
│   ├── docker-compose.yml           # Qdrant + Redis
│   ├── Dockerfile                   # Python API container
│   ├── requirements.txt             # Python dependencies
│   ├── start_server.py              # Server launcher
│   ├── test_api.py                  # API tests
│   └── README_IMPROVED.md           # RAG API docs
│
├── 📂 scripts/                      # Database Scripts
│   ├── 02schema.sql                 # Supabase schema
│   └── health-check.js              # Health check script
│
├── 📂 public/                       # Static Assets
│   └── ...                          # Images, icons, etc.
│
├── 📂 styles/                       # Global Styles
│   └── globals.css                  # Tailwind base styles
│
├── 📂 .github/                      # GitHub Configuration
│   └── copilot-instructions.md      # AI coding guidelines
│
├── 📄 Dockerfile                    # Next.js container
├── 📄 docker-compose.yml            # Local development
├── 📄 docker-compose.prod.yml       # Production deployment
├── 📄 nginx.conf                    # Nginx configuration
├── 📄 nginx-custom.conf             # Docker Nginx config
├── 📄 .dockerignore                 # Docker ignore rules
├── 📄 next.config.mjs               # Next.js configuration
├── 📄 tailwind.config.ts            # Tailwind CSS config
├── 📄 tsconfig.json                 # TypeScript config
├── 📄 package.json                  # Node.js dependencies
├── 📄 pnpm-lock.yaml                # pnpm lockfile
├── 📄 .env.example                  # Environment template
├── 📄 .env.local                    # Local environment (git-ignored)
├── 📄 start-servers.bat             # Windows startup script
├── 📄 start-servers.sh              # Unix startup script
├── 📄 setup-ssl.sh                  # SSL setup script
├── 📄 START_HERE.md                 # Quick start guide
├── 📄 TROUBLESHOOTING.md            # Common issues
├── 📄 DEPLOYMENT_GUIDE.md           # Production deployment
├── 📄 DEPLOYMENT_READINESS_REPORT.md # Security audit
├── 📄 SECURITY_CHECKLIST.md         # Security guidelines
├── 📄 DOCKER_DEPLOYMENT.md          # Docker deployment guide
├── 📄 LICENSE                       # MIT License
└── 📄 README.md                     # This file
```

---

## 📖 API Documentation

### Next.js API Routes (Port 3000)

#### Authentication APIs

**POST /api/auth/register**
- Register new user (student/teacher)
- Request body: `{ email, password, full_name, role, subjects? }`
- Returns: `{ user, token }`

**POST /api/auth/login**
- Authenticate user
- Request body: `{ email, password }`
- Returns: `{ user, token }`

**POST /api/auth/verify**
- Verify JWT token
- Headers: `Authorization: Bearer <token>`
- Returns: `{ user }`

#### User APIs

**GET /api/users/profile**
- Get current user profile
- Requires: JWT token
- Returns: `{ user }`

**PUT /api/users/profile**
- Update user profile
- Request body: `{ full_name?, subjects?, bio? }`
- Returns: `{ user }`

**GET /api/users/students**
- Get all students (teacher only)
- Returns: `{ students: [] }`

#### Notes APIs

**GET /api/notes**
- Get all public notes or user's notes
- Query params: `?user_id=<id>&subject=<subject>`
- Returns: `{ notes: [] }`

**POST /api/notes**
- Create new note
- Request body: `{ title, content, subject, is_public }`
- Returns: `{ note }`

**PUT /api/notes/:id**
- Update note
- Request body: `{ title?, content?, is_public? }`
- Returns: `{ note }`

**DELETE /api/notes/:id**
- Delete note
- Returns: `{ success: true }`

#### Chat APIs

**GET /api/chat/rooms**
- Get available chat rooms
- Returns: `{ rooms: [] }`

**POST /api/chat/verify**
- Teacher verifies student chat request
- Request body: `{ studentId, action: 'accept' | 'reject' }`
- Returns: `{ success: true }`

#### Health APIs

**GET /api/health**
- Overall system health
- Returns: `{ status, services, timestamp }`

**GET /api/health/database**
- Supabase connection check
- Returns: `{ status, latency }`

### Python RAG API (Port 8000)

Full API documentation available at: **http://localhost:8000/docs**

#### Core Endpoints

**POST /query**
```json
Request:
{
  "question": "What is machine learning?",
  "model": "llama-3.3-70b-versatile",
  "source_filter": "all",
  "top_k": 5
}

Response:
{
  "answer": "Machine learning is...",
  "sources": [
    {"content": "...", "metadata": {...}}
  ],
  "model_used": "llama-3.3-70b-versatile",
  "timestamp": "2024-..."
}
```

**POST /generate-flashcards**
```json
Request:
{
  "topic": "Python Programming",
  "num_cards": 10,
  "difficulty": "medium",
  "model": "llama-3.3-70b-versatile"
}

Response:
{
  "flashcards": [
    {
      "front": "What is a Python list?",
      "back": "A mutable ordered collection..."
    }
  ],
  "metadata": {...}
}
```

**POST /ingest/pdf**
```bash
curl -X POST "http://localhost:8000/ingest/pdf" \
  -F "file=@document.pdf" \
  -F "metadata={\"subject\":\"Math\"}"
```

**POST /ingest/url**
```json
Request:
{
  "url": "https://example.com/article",
  "metadata": {
    "source": "web",
    "category": "tutorial"
  }
}
```

**GET /health**
```json
Response:
{
  "status": "healthy",
  "version": "2.0.0",
  "qdrant_status": "connected",
  "redis_status": "connected"
}
```

**GET /status**
- Detailed API statistics
- Collection info
- Cache stats

For complete API reference, visit the interactive docs:
👉 **http://localhost:8000/docs** (Swagger UI)
👉 **http://localhost:8000/redoc** (ReDoc)

---

## 🐳 Docker Deployment

### Local Development with Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Production Deployment with Nginx

#### Prerequisites
- Domain name pointed to your server
- Docker and Docker Compose installed
- Ports 80 and 443 open in firewall

#### Step 1: Configure Environment
```bash
# Copy production environment template
cp .env.docker .env

# Edit with production values
nano .env
```

#### Step 2: Build and Start Services
```bash
# Using production compose file
docker-compose -f docker-compose.prod.yml up -d --build

# Check service health
docker-compose -f docker-compose.prod.yml ps
```

#### Step 3: Setup SSL Certificates
```bash
# Edit setup-ssl.sh with your domains
chmod +x setup-ssl.sh

# Run SSL setup
sudo DOMAINS="edubridge.com www.edubridge.com api.edubridge.com" \
     EMAIL="admin@edubridge.com" \
     ./setup-ssl.sh
```

#### Step 4: Verify Deployment
```bash
# Check all containers are running
docker ps

# Test endpoints
curl https://edubridge.com/api/health
curl https://api.edubridge.com/health
```

### Docker Services Overview

| Service | Container | Port | Description |
|---------|-----------|------|-------------|
| **nginx** | edubridge-nginx | 80, 443 | Reverse proxy with SSL |
| **frontend** | edubridge-frontend | 3000 | Next.js application |
| **rag-api** | edubridge-rag-api | 8000 | Python FastAPI service |
| **postgres** | edubridge-postgres | 5432 | PostgreSQL database |
| **qdrant** | edubridge-qdrant | 6333, 6334 | Vector database |
| **redis** | edubridge-redis | 6379 | Cache layer |
| **certbot** | edubridge-certbot | - | SSL certificate renewal |

### Volume Management

```bash
# List volumes
docker volume ls

# Backup database
docker exec edubridge-postgres pg_dump -U edubridge edubridge_db > backup.sql

# Backup Qdrant data
docker exec edubridge-qdrant tar czf /tmp/qdrant-backup.tar.gz /qdrant/storage
docker cp edubridge-qdrant:/tmp/qdrant-backup.tar.gz ./qdrant-backup.tar.gz

# Restore database
docker exec -i edubridge-postgres psql -U edubridge edubridge_db < backup.sql
```

For detailed Docker deployment instructions, see:
- 📄 **[DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)** - Complete Docker guide
- 📄 **[docker-compose.prod.yml](docker-compose.prod.yml)** - Production configuration
- 📄 **[nginx.conf](nginx.conf)** - Nginx reverse proxy setup

---

## 🔐 Environment Variables

### Frontend (.env.local)

```env
# ============================================================================
# Supabase Configuration
# ============================================================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ============================================================================
# JWT Configuration
# ============================================================================
# Generate: openssl rand -base64 64
JWT_SECRET=your-super-secret-key-min-64-characters-recommended

# ============================================================================
# AI API Keys (Optional)
# ============================================================================
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
GROQ_API_KEY=gsk_...

# ============================================================================
# Cloudinary (Optional - for image uploads)
# ============================================================================
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset

# ============================================================================
# Service URLs (Docker deployment)
# ============================================================================
NEXT_PUBLIC_WS_URL=http://localhost:3000
NEXT_PUBLIC_RAG_URL=http://localhost:8000
RAG_API_URL=http://rag-api:8000  # Internal Docker network

# ============================================================================
# Database (if not using Supabase)
# ============================================================================
DATABASE_URL=postgresql://user:password@localhost:5432/edubridge_db
```

### Python RAG API (pythonApi/.env)

```env
# ============================================================================
# API Configuration
# ============================================================================
APP_NAME=EduBridge RAG API
APP_VERSION=2.0.0
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=false

# ============================================================================
# LLM API Keys (At least one required)
# ============================================================================
GROQ_API_KEY=gsk_your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=sk-your_openai_key

# ============================================================================
# CORS Configuration
# ============================================================================
CORS_ORIGINS=["http://localhost:3000","https://edubridge.com"]

# ============================================================================
# Qdrant Vector Database
# ============================================================================
QDRANT_HOST=localhost
QDRANT_PORT=9333
QDRANT_GRPC_PORT=9334
QDRANT_COLLECTION_NAME=edubridge_documents
QDRANT_PREFER_GRPC=false

# ============================================================================
# Embedding Configuration
# ============================================================================
EMBEDDING_MODEL_NAME=all-MiniLM-L6-v2
EMBEDDING_DIMENSION=384

# ============================================================================
# Text Processing
# ============================================================================
CHUNK_SIZE=500
CHUNK_OVERLAP=50
TOP_K_RESULTS=5

# ============================================================================
# LLM Configuration
# ============================================================================
DEFAULT_LLM_MODEL=llama-3.3-70b-versatile

# ============================================================================
# Redis Cache
# ============================================================================
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=9379
REDIS_DB=0
REDIS_TTL=3600

# ============================================================================
# Logging
# ============================================================================
LOG_LEVEL=INFO
LOG_FILE=logs/rag_api.log

# ============================================================================
# File Upload
# ============================================================================
MAX_UPLOAD_SIZE=52428800  # 50MB in bytes
ALLOWED_FILE_TYPES=[".pdf",".txt",".doc",".docx"]
```

### Security Best Practices

⚠️ **NEVER commit .env files to version control!**

```bash
# Add to .gitignore
.env
.env.local
.env.production
pythonApi/.env
```

🔒 **Generate Strong Secrets**
```bash
# JWT Secret (64 bytes recommended)
openssl rand -base64 64

# API Key
openssl rand -hex 32
```

---

## 💻 Development Guide

### Setting Up Your Development Environment

#### 1. IDE Setup (Recommended: VS Code)

Install recommended extensions:
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Tailwind CSS IntelliSense** - Tailwind autocomplete
- **Python** - Python language support
- **Docker** - Docker management

#### 2. Code Style & Formatting

```bash
# Format code with Prettier
pnpm format

# Lint with ESLint
pnpm lint

# Type check
pnpm type-check
```

#### 3. Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/your-feature-name
```

### Development Scripts

```bash
# Frontend development
pnpm dev              # Start dev server (port 3000)
pnpm build            # Production build
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm type-check       # TypeScript type checking

# Python RAG API
cd pythonApi
python start_server.py    # Start API server
python test_api.py        # Run API tests
python quick_test.py      # Quick smoke test

# Docker
docker-compose up -d      # Start services
docker-compose down       # Stop services
docker-compose logs -f    # View logs
```

### Adding New Features

#### Creating a New Page

```typescript
// app/new-page/page.tsx
import { Metadata } from 'next';
import { withAuth } from '@/components/hoc/withAuth';

export const metadata: Metadata = {
  title: 'New Page | EduBridge',
  description: 'Page description',
};

function NewPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold">New Page</h1>
    </div>
  );
}

export default withAuth(NewPage, ['student', 'teacher']);
```

#### Creating an API Route

```typescript
// app/api/new-endpoint/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // Your logic here
    const data = await supabaseAdmin
      .from('table')
      .select('*');

    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

#### Adding a Python RAG Endpoint

```python
# pythonApi/app/main_improved.py
@app.post("/new-endpoint")
async def new_endpoint(request: YourRequestModel):
    """
    Your endpoint description.
    """
    try:
        # Your logic here
        result = await process_request(request)
        return {"result": result}
    except Exception as e:
        logger.error(f"Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
```

### Database Migrations

#### Supabase Schema Changes

1. Edit `scripts/02schema.sql`
2. Run migration in Supabase dashboard SQL editor
3. Update TypeScript types if needed

#### Adding Qdrant Collection

```python
# pythonApi/app/vector_store.py
def create_new_collection(self, collection_name: str):
    self.client.create_collection(
        collection_name=collection_name,
        vectors_config=VectorParams(
            size=self.embedding_dimension,
            distance=Distance.COSINE
        )
    )
```

### Debugging Tips

#### Frontend Debugging

```typescript
// Use React DevTools
// Add console.log strategically
console.log('Debug:', { variable, state });

// Use VS Code debugger
// Add to .vscode/launch.json
{
  "type": "chrome",
  "request": "launch",
  "name": "Next.js: debug client-side",
  "url": "http://localhost:3000",
  "webRoot": "${workspaceFolder}"
}
```

#### Backend Debugging

```bash
# View API logs
docker logs -f edubridge-rag-api

# Check Qdrant collections
curl http://localhost:9333/collections

# Test RAG query
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"question": "test"}'
```

---

## 🧪 Testing

### Health Checks

#### Automated Health Check Script
```bash
node scripts/health-check.js --detailed
```

#### Manual Health Checks
```bash
# Frontend
curl http://localhost:3000/api/health

# Python RAG API
curl http://localhost:8000/health

# Qdrant
curl http://localhost:9333/health

# Redis
docker exec edubridge-redis redis-cli ping
```

### API Testing

#### Python RAG API Tests
```bash
cd pythonApi
python test_api.py
```

Test coverage:
- ✅ Health endpoint
- ✅ Status endpoint
- ✅ Query endpoint (RAG)
- ✅ Flashcard generation
- ✅ PDF ingestion
- ✅ URL ingestion

#### Manual API Testing

Using cURL:
```bash
# Test RAG query
curl -X POST "http://localhost:8000/query" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is Python?",
    "model": "llama-3.3-70b-versatile",
    "top_k": 3
  }'

# Generate flashcards
curl -X POST "http://localhost:8000/generate-flashcards" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Machine Learning",
    "num_cards": 5,
    "difficulty": "medium"
  }'
```

Using Swagger UI:
- Navigate to http://localhost:8000/docs
- Click "Try it out" on any endpoint
- Fill in parameters and execute

### Frontend Testing

```bash
# Type checking
pnpm type-check

# Linting
pnpm lint

# Build test
pnpm build
```

### Load Testing (Optional)

```bash
# Install Apache Bench
sudo apt-get install apache2-utils

# Test API endpoint
ab -n 1000 -c 10 http://localhost:8000/health
```

---

## 🚀 Deployment

### Production Deployment Options

#### Option 1: Vercel + Railway (Recommended for Beginners)

**Deploy Frontend to Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

**Deploy Python API to Railway:**
1. Go to [railway.app](https://railway.app)
2. Create new project
3. Connect GitHub repository
4. Select `pythonApi` directory
5. Add environment variables
6. Deploy

**Setup Qdrant Cloud:**
1. Go to [cloud.qdrant.io](https://cloud.qdrant.io)
2. Create cluster
3. Update `QDRANT_HOST` and `QDRANT_API_KEY` in environment

#### Option 2: Docker on VPS (Full Control)

**1. Prepare VPS (Ubuntu 22.04)**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

**2. Clone and Configure**
```bash
git clone https://github.com/dhananjaykakade/EduBridge.git
cd EduBridge

# Configure environment
cp .env.docker .env
nano .env  # Edit with production values
```

**3. Deploy with Docker**
```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d --build

# Setup SSL
chmod +x setup-ssl.sh
sudo ./setup-ssl.sh
```

**4. Configure DNS**
Point your domain A records to your VPS IP:
```
edubridge.com       →  YOUR_VPS_IP
www.edubridge.com   →  YOUR_VPS_IP
api.edubridge.com   →  YOUR_VPS_IP
admin.edubridge.com →  YOUR_VPS_IP
```

#### Option 3: AWS/GCP/Azure (Enterprise)

See detailed guides:
- 📄 **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Step-by-step deployment
- 📄 **[DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)** - Docker production setup

### Pre-Deployment Checklist

Before deploying to production, review:

✅ **Security**
- [ ] All API keys rotated and secured
- [ ] JWT_SECRET is strong (64+ bytes)
- [ ] No console.log statements in production code
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] HTTPS/SSL configured

✅ **Environment**
- [ ] All .env variables set correctly
- [ ] Database backups configured
- [ ] Error monitoring setup (Sentry, etc.)
- [ ] Logging configured

✅ **Performance**
- [ ] Production build tested
- [ ] Database indexes created
- [ ] CDN configured for static assets
- [ ] Caching enabled (Redis)

✅ **Testing**
- [ ] All features tested
- [ ] API endpoints tested
- [ ] Load testing completed
- [ ] Mobile responsiveness verified

For detailed security checklist:
📄 **[SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)**

For deployment readiness report:
📄 **[DEPLOYMENT_READINESS_REPORT.md](DEPLOYMENT_READINESS_REPORT.md)**

### Monitoring & Maintenance

**Application Monitoring:**
```bash
# View logs
docker-compose logs -f

# Check container health
docker ps

# Monitor resources
docker stats
```

**Database Backups:**
```bash
# Automated daily backup script
0 2 * * * /path/to/backup.sh
```

**SSL Certificate Renewal:**
```bash
# Certbot auto-renewal (runs twice daily)
0 0,12 * * * docker-compose restart certbot
```

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### How to Contribute

1. **Fork the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/EduBridge.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Write clean, documented code
   - Follow the existing code style
   - Add tests if applicable

4. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```

   Use conventional commits:
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation changes
   - `style:` - Code style changes
   - `refactor:` - Code refactoring
   - `test:` - Adding tests
   - `chore:` - Maintenance tasks

5. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Create a Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Provide a clear description of changes

### Code Standards

- **TypeScript**: Use strict typing, avoid `any`
- **React**: Use functional components with hooks
- **CSS**: Use Tailwind CSS utilities
- **Python**: Follow PEP 8 style guide
- **API**: RESTful conventions
- **Comments**: Document complex logic

### Areas for Contribution

🔧 **Bug Fixes**
- Check [Issues](https://github.com/dhananjaykakade/EduBridge/issues) for bugs

✨ **New Features**
- Video chat integration
- Advanced analytics dashboard
- Mobile app (React Native)
- Gamification features
- AI tutor personalization

📝 **Documentation**
- Improve README
- Add tutorials
- Translate to other languages

🧪 **Testing**
- Write unit tests
- Add integration tests
- Performance testing

### Development Resources

- 📖 [Next.js Documentation](https://nextjs.org/docs)
- 📖 [React Documentation](https://react.dev)
- 📖 [FastAPI Documentation](https://fastapi.tiangolo.com/)
- 📖 [Qdrant Documentation](https://qdrant.tech/documentation/)
- 📖 [Supabase Documentation](https://supabase.com/docs)

---

## 📜 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024 EduBridge Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

See [LICENSE](LICENSE) file for full details.

---

## 📞 Support & Community

### Get Help

- 📧 **Email**: support@edubridge.com
- 💬 **Discord**: [Join our community](https://discord.gg/edubridge)
- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/dhananjaykakade/EduBridge/issues)
- 💡 **Feature Requests**: [GitHub Discussions](https://github.com/dhananjaykakade/EduBridge/discussions)

### Documentation

- 📘 **Quick Start**: [START_HERE.md](START_HERE.md)
- 🐳 **Docker Guide**: [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md)
- 🚀 **Deployment**: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- 🔧 **Troubleshooting**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- 🔒 **Security**: [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)
- 🐍 **RAG API**: [pythonApi/README_IMPROVED.md](pythonApi/README_IMPROVED.md)

### Acknowledgments

Built with ❤️ using amazing open-source projects:
- [Next.js](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [Qdrant](https://qdrant.tech/) - Vector database
- [Supabase](https://supabase.com/) - Backend as a Service
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Groq](https://groq.com/) - Fast LLM inference

---

## 🗺️ Roadmap

### Version 2.0 (Current) ✅
- [x] Anonymous student-teacher chat
- [x] RAG-powered AI assistant
- [x] Flashcard generation
- [x] Note sharing
- [x] Study groups
- [x] Docker deployment
- [x] Production-ready architecture

### Version 2.1 (Q1 2025) 🚧
- [ ] Video chat integration
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Offline mode support
- [ ] Push notifications
- [ ] Email notifications

### Version 2.2 (Q2 2025) 📋
- [ ] Gamification features (points, badges)
- [ ] AI tutor personalization
- [ ] Voice-to-text integration
- [ ] Multi-language support
- [ ] Accessibility improvements
- [ ] Performance optimizations

### Version 3.0 (Q3 2025) 🎯
- [ ] Live class streaming
- [ ] Whiteboard collaboration
- [ ] Assignment submission system
- [ ] Grading automation
- [ ] Parent dashboard
- [ ] School administration panel

---

## ⭐ Star History

If you find this project helpful, please consider giving it a star! ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=dhananjaykakade/EduBridge&type=Date)](https://star-history.com/#dhananjaykakade/EduBridge&Date)

---

## 📊 Project Stats

![GitHub repo size](https://img.shields.io/github/repo-size/dhananjaykakade/EduBridge)
![GitHub language count](https://img.shields.io/github/languages/count/dhananjaykakade/EduBridge)
![GitHub top language](https://img.shields.io/github/languages/top/dhananjaykakade/EduBridge)
![GitHub last commit](https://img.shields.io/github/last-commit/dhananjaykakade/EduBridge)
![GitHub contributors](https://img.shields.io/github/contributors/dhananjaykakade/EduBridge)

---

<div align="center">

**Made with ❤️ by the EduBridge Team**

[Website](https://edubridge.com) • [GitHub](https://github.com/dhananjaykakade/EduBridge) • [Documentation](https://docs.edubridge.com) • [Discord](https://discord.gg/edubridge)

© 2024 EduBridge. All rights reserved.

</div>
