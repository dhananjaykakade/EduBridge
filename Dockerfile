# ==============================================================================
# Production Dockerfile for Next.js EduBridge Frontend
# ==============================================================================
# Optimized multi-stage build with better caching and smaller final image
# ==============================================================================

# Base stage - install pnpm
FROM node:20-slim AS base

# Install pnpm globally and curl for healthcheck
RUN apt-get update && apt-get install -y curl && \
    npm install -g pnpm@9 && \
    rm -rf /var/lib/apt/lists/*

# Dependencies stage - better layer caching
FROM base AS deps
WORKDIR /app

# Copy only dependency manifests first (better caching)
COPY package.json pnpm-lock.yaml* package-lock.json* ./

# Disable pnpm update notifier for non-interactive builds
ENV PNPM_UPDATE_NOTIFIER=false

# Install dependencies - this layer is cached unless package files change
# Note: Using --no-frozen-lockfile for Docker builds to handle lockfile sync
RUN \
  if [ -f pnpm-lock.yaml ]; then \
    pnpm install --no-frozen-lockfile; \
  elif [ -f package-lock.json ]; then \
    npm ci; \
  else \
    npm install; \
  fi

# Builder stage
FROM base AS builder
WORKDIR /app

# Copy installed dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source code
COPY . .

# Set build-time environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Build-time args for Next.js
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG SUPABASE_SERVICE_ROLE_KEY
ARG JWT_SECRET
ARG NEXT_PUBLIC_WS_URL
ARG NEXT_PUBLIC_RAG_URL
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
ARG NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
ARG GROQ_API_KEY
ARG OPENAI_API_KEY
ARG GEMINI_API_KEY

# Set build-time env vars
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY
ENV JWT_SECRET=$JWT_SECRET
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_PUBLIC_RAG_URL=$NEXT_PUBLIC_RAG_URL
ENV NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=$NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
ENV NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=$NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
ENV GROQ_API_KEY=$GROQ_API_KEY
ENV OPENAI_API_KEY=$OPENAI_API_KEY
ENV GEMINI_API_KEY=$GEMINI_API_KEY

# Ensure public directory exists
RUN mkdir -p public

# Build Next.js application
RUN \
  if [ -f pnpm-lock.yaml ]; then \
    pnpm run build; \
  elif [ -f package-lock.json ]; then \
    npm run build; \
  else \
    npm run build; \
  fi

# Production stage - minimal runtime image
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user for security
RUN groupadd --system --gid 1001 nodejs && \
    useradd --system --uid 1001 nextjs

# Copy standalone build (Next.js outputs everything needed to /standalone)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Create logs and uploads directories
RUN mkdir -p /app/logs /app/uploads && chown -R nextjs:nodejs /app/logs /app/uploads

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Standalone mode: server.js is at the root of standalone output
CMD ["node", "server.js"]
