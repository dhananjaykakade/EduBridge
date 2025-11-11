# EduBridge AI Coding Guidelines

## Project Overview
**EduBridge** is a full-stack educational platform with anonymous student-teacher chat, RAG-powered AI assistance, flashcard generation, and note sharing. The architecture consists of:
- **Frontend**: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS
- **Backend API**: Next.js API routes (`/app/api/*`) with Supabase PostgreSQL
- **RAG Service**: FastAPI Python service (`pythonApi/`) with Qdrant vector DB + Groq LLM

## Architecture & Data Flow

### 1. Multi-Service Architecture
```
Frontend (3000) → Next.js API Routes → Supabase PostgreSQL
                → FastAPI RAG (8000) → Qdrant (9333) + Groq
                → WebSocket (Socket.io) → Real-time chat
```

**Critical**: The app uses THREE separate backend services:
- Next.js API routes for auth/users/notes (Supabase)
- Python FastAPI for RAG queries/flashcards (Qdrant + Groq)
- WebSocket server for real-time chat (Socket.io)

### 2. Port Configuration (NEVER CHANGE)
- Frontend: `3000` (Next.js)
- RAG API: `8000` (FastAPI)
- Qdrant: `9333` (REST), `9334` (gRPC) — remapped to avoid conflicts
- Redis: `9379` — remapped to avoid conflicts
- **All database ports use 9xxx range to prevent conflicts**

### 3. Dual Database Architecture
- **Supabase PostgreSQL**: User auth, profiles, notes, chat metadata
- **Qdrant Vector DB**: Document embeddings, RAG retrieval
  - Runs in Docker container (`pythonApi/docker-compose.yml`)
  - Persistent storage via Docker volumes
  - Access dashboard at `http://localhost:9333/dashboard`

## Development Workflows

### Starting the Project
**ALWAYS use the automated scripts** — manual startup causes port conflicts:
```bash
# Windows (recommended)
start-servers.bat

# Linux/Mac/Git Bash
./start-servers.sh
```

This starts:
1. Docker containers (Qdrant + Redis)
2. Python RAG API server (port 8000)
3. Next.js frontend (port 3000)

### First-Time Setup
```bash
# 1. Start Docker services first
cd pythonApi && docker-compose up -d

# 2. Configure Python environment
cd pythonApi
cp .env.example .env
# Add GROQ_API_KEY to .env
pip install -r requirements.txt

# 3. Install frontend dependencies
pnpm install  # or npm install

# 4. Configure frontend .env.local (Supabase credentials)
```

### Python RAG Service (`pythonApi/`)
**Code Organization** (modular v2.0 architecture):
- `app/main_improved.py` — FastAPI endpoints (740 lines)
- `app/vector_store.py` — Qdrant client wrapper (250 lines)
- `app/config.py` — Environment settings (70 lines)
- `app/logger.py` — Structured logging (50 lines)
- `app/utils.py` — Text processing, chunking (150 lines)

**Key Endpoints**:
- `POST /query` — RAG question answering
- `POST /generate-flashcards` — AI flashcard generation
- `POST /ingest/pdf` — Document upload
- `POST /ingest/url` — Web scraping
- `GET /health`, `/status` — Monitoring

**Testing**:
```bash
cd pythonApi
python test_api.py  # Automated test suite
curl http://localhost:8000/health  # Quick check
```

## Critical Patterns & Conventions

### Authentication Flow
1. **Registration**: `/api/auth/register` → Supabase users table
2. **Login**: `/api/auth/login` → JWT token (7-day expiry)
3. **Token Storage**: Client-side in `localStorage` via `utils/auth.ts`
4. **Verification**: `/api/auth/verify` → validates JWT on protected routes
5. **Context**: `AuthContext.tsx` provides `useAuth()` hook globally

**Auth Token Pattern**:
```typescript
// Frontend: Always use AuthContext
import { useAuth } from '@/contexts/AuthContext';
const { user, login, logout, isAuthenticated } = useAuth();

// API routes: Verify JWT in headers
const token = request.headers.get('Authorization')?.replace('Bearer ', '');
const decoded = jwt.verify(token, process.env.JWT_SECRET!);
```

### Database Schema (Supabase)
**Users table** (`scripts/02schema.sql`):
- `role`: `'student' | 'teacher'` — CRITICAL for access control
- `anonymous_name` — Used in chat to hide real identity
- `subjects` — TEXT field, comma-separated
- `email_verified`, `is_active` — Account status flags

**Row-Level Security (RLS)** is ENABLED:
- Users can only SELECT/UPDATE their own profile
- Never bypass RLS — always use `supabaseAdmin` for service role operations

### Real-Time Chat Architecture
**Dual WebSocket Implementation**:
1. **Socket.io** (`lib/websocket-server.ts`, `hooks/useWebSocket.ts`):
   - Teacher-student chat rooms
   - Presence tracking
   - Typing indicators
   
2. **Native WebSocket** (`app/api/ws/route.ts`, `hooks/useWS.ts`):
   - Legacy implementation
   - Consider migrating to Socket.io

**Chat Room Matching**:
- Students join rooms by subject (e.g., `room:mathematics`)
- Teachers can verify/reject student requests (`/api/chat/verify`)
- Anonymous names protect student identity

### Frontend Routing Patterns
- **Public**: `/`, `/login`, `/register`
- **Student**: `/student-dashboard`, `/chat/[subject]`, `/flashcards`, `/notes`
- **Teacher**: `/teacher-dashboard`, `/teacher-chat`, `/verification`
- **Admin**: `/admin/health`

**Protected Route HOC**: `components/hoc/withAuth.tsx` wraps pages requiring authentication

### Component Organization
- `components/ui/*` — shadcn/ui primitives (DO NOT modify directly)
- `components/*` — Business logic components
- `app/**/page.tsx` — Next.js App Router pages
- `hooks/*` — Reusable React hooks

### Styling Conventions
- **Tailwind CSS v4** (PostCSS plugin architecture)
- Custom fonts: `--font-inter`, `--font-poppins` (see `app/layout.tsx`)
- Dark mode: `ThemeContext.tsx` + `next-themes`
- **DO NOT use inline styles** — Tailwind utilities only

## Environment Variables

### Frontend (`.env.local`)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...  # Public anon key
SUPABASE_SERVICE_ROLE_KEY=eyJ...      # Server-side only
JWT_SECRET=your-secret-key             # Sign auth tokens
```

### Python RAG (`.env`)
```bash
GROQ_API_KEY=gsk_...                  # REQUIRED for LLM
QDRANT_HOST=localhost
QDRANT_PORT=9333                      # Custom port mapping
CHUNK_SIZE=500                        # Text chunking config
TOP_K_RESULTS=5                       # Default retrieval count
```

## Common Gotchas & Solutions

### 1. Port Conflicts
**Problem**: `EADDRINUSE` errors on startup  
**Solution**: ALL database ports are remapped to 9xxx range in `docker-compose.yml`. Never use default ports (6333, 6379).

### 2. Supabase Connection Failures
**Diagnosis**:
```bash
curl http://localhost:3000/api/health/database  # Detailed check
node scripts/health-check.js                    # Automated tests
```
**Common causes**: Missing `.env.local`, wrong `SERVICE_ROLE_KEY`, network issues  
**Fix**: Check `TROUBLESHOOTING.md` for step-by-step recovery

### 3. Auth Session Issues
**"Auth session missing!" in health checks** is EXPECTED — health endpoints run without user context. Only worry if actual login fails.

### 4. Docker Container State
```bash
docker-compose ps                     # Check running state
docker-compose logs -f qdrant         # Debug Qdrant issues
docker-compose down -v                # Nuclear option: delete all data
```

### 5. TypeScript Build Errors
Next.js config has `ignoreBuildErrors: true` and `ignoreDuringBuilds: true` for rapid development. Fix TS errors before production deployment.

## Testing & Health Monitoring

### Automated Health Checks
```bash
# CLI check
node scripts/health-check.js --detailed

# Web dashboard
open http://localhost:3000/admin/health

# API endpoints
curl http://localhost:3000/api/health           # Overall status
curl http://localhost:3000/api/health/database  # Supabase check
curl http://localhost:8000/health               # RAG API check
```

### Python RAG Testing
```bash
cd pythonApi
python test_api.py    # Full test suite
python quick_test.py  # Smoke test
```

## File Organization Best Practices

### Adding New Features
1. **API Route**: Create in `app/api/[feature]/route.ts`
2. **React Hook**: Add to `hooks/use[Feature].ts`
3. **Component**: Add to `components/[feature-name].tsx`
4. **Type Definitions**: Add to relevant `*.ts` file (avoid global types file)

### Python RAG Extensions
1. Add endpoints to `pythonApi/app/main_improved.py`
2. Utilities go in `pythonApi/app/utils.py`
3. Configuration in `pythonApi/app/config.py` + `.env`
4. Update `requirements.txt` for new dependencies

## Documentation References
- **Quick Start**: `START_HERE.md` — 5-minute setup guide
- **Troubleshooting**: `TROUBLESHOOTING.md` — Common errors + solutions
- **RAG API**: `pythonApi/README_IMPROVED.md` — Complete FastAPI guide
- **Port Config**: `pythonApi/PORT_REFERENCE.md` — Port mapping reference
- **Project Status**: `pythonApi/STATUS.md` — Phase 1 completion summary

## Code Quality Standards
- **TypeScript**: Use strict typing, avoid `any`
- **Error Handling**: Always use try-catch in API routes, return proper HTTP status codes
- **Logging**: Python uses structured JSON logs (`logs/rag_api.log`), Next.js uses console
- **Validation**: Zod schemas for all API inputs (see `app/api/auth/login/route.ts`)
- **Security**: Never commit `.env` files, use RLS for database access
