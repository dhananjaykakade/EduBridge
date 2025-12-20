# 🚀 EduBridge Production Deployment Guide

This guide walks you through deploying EduBridge to production safely and securely.

## ⚠️ STOP! Read This First

**DO NOT DEPLOY** until you have:
1. ✅ Read `DEPLOYMENT_READINESS_REPORT.md`
2. ✅ Completed `SECURITY_CHECKLIST.md`
3. ✅ Run `pre-deployment-check.ps1` (Windows) or `pre-deployment-check.sh` (Linux/Mac)
4. ✅ Fixed all CRITICAL issues

---

## 📋 Prerequisites

### Required Services
- [ ] **Vercel** account (or Railway/Netlify for Next.js)
- [ ] **Railway** or **Render** account (for Python API)
- [ ] **Supabase** project (already set up)
- [ ] **Cloudinary** account (already set up)
- [ ] **Sentry** account (for error tracking - recommended)

### Required Tools
- [ ] Node.js 18+ installed
- [ ] Git configured
- [ ] Vercel CLI (optional): `npm install -g vercel`
- [ ] Railway CLI (optional): `npm install -g @railway/cli`

---

## 🔐 Phase 1: Security Hardening (CRITICAL)

### 1.1 Rotate All API Keys

**Why**: Your current API keys are exposed in git history or .env files

**Steps**:
```bash
# 1. Supabase - Create new project or rotate keys
# Go to: https://app.supabase.com/project/[your-project]/settings/api
# - Generate new anon key
# - Generate new service role key

# 2. OpenAI - Rotate key
# Go to: https://platform.openai.com/api-keys
# - Revoke old key
# - Create new key

# 3. Groq - Rotate key
# Go to: https://console.groq.com/keys
# - Delete old key
# - Create new key

# 4. Gemini - Rotate key
# Go to: https://makersuite.google.com/app/apikey
# - Delete old key
# - Create new key

# 5. Cloudinary - Verify credentials
# Go to: https://cloudinary.com/console
# - Note cloud name and upload preset
```

### 1.2 Generate Secure JWT Secret

```bash
# Windows PowerShell
$bytes = New-Object byte[] 64
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[System.BitConverter]::ToString($bytes).Replace("-","").ToLower()

# Linux/Mac/Git Bash
openssl rand -hex 64
```

**Save this secret securely** - you'll need it for deployment!

### 1.3 Update Environment Variables

Create production `.env` (DO NOT commit):
```bash
# Copy example
cp .env.example .env.production.local

# Edit with your NEW keys
# NEVER use the old keys from .env.local
```

---

## 🧹 Phase 2: Code Cleanup (REQUIRED)

### 2.1 Remove Console Statements

**Option 1: Manual Review**
```bash
# Find all console statements
grep -r "console\." app/ components/ hooks/ lib/

# Remove them manually
```

**Option 2: Automated (with babel-plugin-transform-remove-console)**
```bash
# Install
npm install --save-dev babel-plugin-transform-remove-console

# Add to next.config.mjs
const removeConsole = require('babel-plugin-transform-remove-console')

module.exports = {
  // ... existing config
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
  }
}
```

### 2.2 Fix TypeScript Errors

```bash
# Remove build error ignoring
# Edit next.config.mjs and REMOVE these lines:
# eslint: { ignoreDuringBuilds: true },
# typescript: { ignoreBuildErrors: true }

# Fix all TypeScript errors
npm run build

# If successful, proceed. If errors, fix them first!
```

### 2.3 Replace Hardcoded URLs

Find and replace all instances:
```typescript
// BEFORE (BAD)
const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000'

// AFTER (GOOD)
const wsUrl = process.env.NEXT_PUBLIC_WS_URL
if (!wsUrl) {
  throw new Error('NEXT_PUBLIC_WS_URL must be set')
}
```

Files to update:
- `hooks/useWebSocket.ts`
- `hooks/useSubjectChat.ts`
- `app/api/ws/route.ts`
- `app/api/flashcards/generate/route.ts`

---

## 🏗️ Phase 3: Frontend Deployment (Vercel)

### 3.1 Install Vercel CLI (Optional)

```bash
npm install -g vercel
vercel login
```

### 3.2 Configure Project

**Option A: Vercel Dashboard (Recommended)**
1. Go to https://vercel.com/new
2. Import Git repository
3. Select `edubridge` project
4. Configure build settings:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

**Option B: Vercel CLI**
```bash
vercel
# Follow prompts
```

### 3.3 Set Environment Variables

**In Vercel Dashboard**:
1. Go to Project Settings → Environment Variables
2. Add ALL variables from `.env.production.local`:

```bash
# Required Variables
NEXT_PUBLIC_SUPABASE_URL=https://[your-new-project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[your-new-anon-key]
SUPABASE_SERVICE_ROLE_KEY=[your-new-service-role-key]
JWT_SECRET=[your-new-64-byte-secret]

# API Keys
OPENAI_API_KEY=[new-key]
GEMINI_API_KEY=[new-key]
GROQ_API_KEY=[new-key]

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=[your-cloud-name]
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=[your-preset]

# URLs (will update after Python API deployment)
NEXT_PUBLIC_WS_URL=https://[your-domain].vercel.app
NEXT_PUBLIC_RAG_URL=[will-add-after-python-deployment]
RAG_API_URL=[will-add-after-python-deployment]
```

### 3.4 Deploy

```bash
# Automatic deployment
git push origin main

# Or manual
vercel --prod
```

### 3.5 Verify Deployment

```bash
# Check health endpoint
curl https://[your-domain].vercel.app/api/health

# Check database connection
curl https://[your-domain].vercel.app/api/health/database
```

---

## 🐍 Phase 4: Python RAG API Deployment (Railway)

### 4.1 Prepare Python API

```bash
cd pythonApi

# Update CORS for production
# Edit app/config.py
cors_origins: list = [
  "http://localhost:3000",
  "https://[your-vercel-domain].vercel.app"
]
```

### 4.2 Create Railway Project

**Option A: Railway Dashboard**
1. Go to https://railway.app/new
2. Select "Deploy from GitHub repo"
3. Choose `edubridge` repository
4. Set root directory: `pythonApi`

**Option B: Railway CLI**
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### 4.3 Configure Railway

**Environment Variables**:
```bash
# API Keys
GROQ_API_KEY=[your-new-groq-key]
GEMINI_API_KEY=[your-new-gemini-key]
OPENAI_API_KEY=[your-new-openai-key]

# App Settings
APP_NAME=EduBridge RAG API
APP_VERSION=2.0.0
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=false

# CORS (IMPORTANT!)
CORS_ORIGINS=["https://[your-vercel-domain].vercel.app"]

# Qdrant (Railway will provide internal URL)
QDRANT_HOST=qdrant.railway.internal
QDRANT_PORT=6333
QDRANT_COLLECTION_NAME=edubridge_documents

# Other settings
EMBEDDING_MODEL_NAME=all-MiniLM-L6-v2
CHUNK_SIZE=500
TOP_K_RESULTS=5
DEFAULT_LLM_MODEL=llama-3.3-70b-versatile
LOG_LEVEL=INFO
```

### 4.4 Deploy Qdrant

**In Railway**:
1. Add new service → Database → Qdrant
2. Note the internal URL
3. Update `QDRANT_HOST` in Python API to use Railway's internal networking

**Alternative: Use Qdrant Cloud**
1. Sign up at https://cloud.qdrant.io
2. Create cluster
3. Get API key and URL
4. Update environment variables

### 4.5 Deploy Python API

```bash
# Railway will auto-deploy on git push
git push origin main

# Or manually
railway up
```

### 4.6 Verify Python API

```bash
# Check health
curl https://[your-railway-domain].railway.app/health

# Check API docs
open https://[your-railway-domain].railway.app/docs
```

---

## 🔗 Phase 5: Connect Services

### 5.1 Update Frontend with Python API URL

**In Vercel Dashboard**:
1. Go to Environment Variables
2. Update:
```bash
NEXT_PUBLIC_RAG_URL=https://[your-railway-domain].railway.app
RAG_API_URL=https://[your-railway-domain].railway.app
```

### 5.2 Update Python API CORS

**In Railway Dashboard**:
1. Update `CORS_ORIGINS`:
```bash
CORS_ORIGINS=["https://[your-vercel-domain].vercel.app"]
```

### 5.3 Redeploy Both Services

```bash
# Trigger Vercel redeploy
vercel --prod

# Railway auto-redeploys on env var change
```

---

## 🧪 Phase 6: Testing

### 6.1 Smoke Tests

```bash
# Frontend health
curl https://[your-domain].vercel.app/api/health

# Python API health
curl https://[your-rag-api].railway.app/health

# Test auth
curl -X POST https://[your-domain].vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### 6.2 Feature Tests

- [ ] User registration works
- [ ] User login works
- [ ] Student dashboard loads
- [ ] Teacher dashboard loads
- [ ] Chat system works (WebSocket)
- [ ] Flashcard generation works (RAG API)
- [ ] Notes upload works (Cloudinary)
- [ ] AI features work (Groq/Gemini)

### 6.3 Performance Tests

- [ ] Page load times < 3 seconds
- [ ] API response times < 500ms
- [ ] No console errors in browser
- [ ] No 404s or failed requests
- [ ] WebSocket connections stable

---

## 📊 Phase 7: Monitoring Setup

### 7.1 Sentry Error Tracking

```bash
# Install Sentry
npm install --save @sentry/nextjs

# Initialize
npx @sentry/wizard -i nextjs

# Configure in sentry.client.config.ts
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
})
```

### 7.2 Vercel Analytics

```bash
# Install
npm install @vercel/analytics

# Add to layout.tsx
import { Analytics } from '@vercel/analytics/react'

<Analytics />
```

### 7.3 Set Up Alerts

**Sentry Alerts**:
- [ ] Error rate > 10/hour
- [ ] 500 errors
- [ ] Failed auth attempts > 100/hour

**Vercel Monitoring**:
- [ ] Deployment failures
- [ ] Build errors
- [ ] High response times

---

## 🔄 Phase 8: Post-Deployment

### 8.1 Database Backup

```bash
# Supabase provides automatic backups
# Verify in: https://app.supabase.com/project/[id]/settings/backup

# Test restore procedure (in staging)
```

### 8.2 Documentation

- [ ] Update README with production URLs
- [ ] Document environment variables
- [ ] Document deployment process
- [ ] Create runbook for common issues

### 8.3 Security Review

- [ ] Run `npm audit` and fix issues
- [ ] Verify all API keys rotated
- [ ] Test rate limiting (if implemented)
- [ ] Review CORS settings
- [ ] Check SSL/TLS certificates

### 8.4 Performance Optimization

- [ ] Enable Vercel Edge Functions (if needed)
- [ ] Set up CDN for static assets
- [ ] Optimize database queries
- [ ] Enable Redis caching (optional)

---

## 🚨 Rollback Procedure

If deployment fails or issues arise:

### 1. Immediate Rollback (Vercel)
```bash
# In Vercel Dashboard
# Deployments → [previous-working-deployment] → Promote to Production

# Or via CLI
vercel rollback
```

### 2. Rollback Python API (Railway)
```bash
# In Railway Dashboard
# Deployments → [previous-working-deployment] → Redeploy
```

### 3. Database Rollback
```bash
# Supabase doesn't auto-rollback
# Restore from backup if schema changed
# Go to: Backups → Select backup → Restore
```

---

## 📞 Support & Troubleshooting

### Common Issues

**1. 500 Errors After Deployment**
- Check Vercel logs: `vercel logs`
- Verify environment variables set
- Check Sentry error dashboard

**2. WebSocket Not Connecting**
- Verify `NEXT_PUBLIC_WS_URL` uses WSS (not WS)
- Check CORS settings
- Test WebSocket endpoint directly

**3. Python API Not Responding**
- Check Railway logs
- Verify Qdrant connection
- Test `/health` endpoint
- Check memory/CPU usage

**4. Database Connection Errors**
- Verify Supabase credentials
- Check connection pooling
- Review RLS policies
- Test direct database connection

**5. File Upload Failing**
- Verify Cloudinary credentials
- Check file size limits
- Test Cloudinary upload preset
- Review network errors

### Getting Help

- **Vercel Support**: https://vercel.com/support
- **Railway Support**: https://railway.app/help
- **Supabase Support**: https://supabase.com/support
- **Sentry Support**: https://sentry.io/support

---

## ✅ Deployment Checklist

### Pre-Deployment
- [ ] Read DEPLOYMENT_READINESS_REPORT.md
- [ ] Complete SECURITY_CHECKLIST.md
- [ ] Run pre-deployment-check script
- [ ] Fix all CRITICAL issues
- [ ] Rotate all API keys
- [ ] Generate new JWT_SECRET
- [ ] Remove console.log statements
- [ ] Fix TypeScript errors
- [ ] Test locally with production settings

### Deployment
- [ ] Deploy frontend to Vercel
- [ ] Deploy Python API to Railway
- [ ] Deploy Qdrant vector database
- [ ] Set all environment variables
- [ ] Update CORS settings
- [ ] Connect services together

### Post-Deployment
- [ ] Run smoke tests
- [ ] Test all features
- [ ] Set up monitoring (Sentry)
- [ ] Configure alerts
- [ ] Document deployment
- [ ] Create backup strategy
- [ ] Verify security settings

### Ongoing
- [ ] Monitor error rates
- [ ] Review performance metrics
- [ ] Update dependencies monthly
- [ ] Run security audits quarterly
- [ ] Test backup restore procedure

---

## 🎉 Success!

If you've completed all steps, your EduBridge application is now:
- ✅ Securely deployed
- ✅ Monitored for errors
- ✅ Backed up regularly
- ✅ Production-ready

**Next Steps**:
1. Share production URL with stakeholders
2. Set up custom domain (if needed)
3. Plan feature releases
4. Monitor user feedback
5. Iterate and improve!

---

**Last Updated**: November 21, 2025  
**Deployment Platform**: Vercel + Railway  
**Estimated Deployment Time**: 4-6 hours
