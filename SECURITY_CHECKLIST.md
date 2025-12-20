# 🔒 EduBridge Security Checklist

## Pre-Deployment Security Audit

### 🔑 API Keys & Secrets

- [ ] **Rotate ALL API keys** before production deployment
  - [ ] Supabase keys
  - [ ] OpenAI API key
  - [ ] Gemini API key
  - [ ] Groq API key
  - [ ] Cloudinary credentials
  
- [ ] **Generate new JWT_SECRET**
  ```bash
  openssl rand -hex 64
  ```

- [ ] **Verify .gitignore** includes:
  - [ ] `.env`
  - [ ] `.env.local`
  - [ ] `.env.production`
  - [ ] `pythonApi/.env`

- [ ] **Remove keys from git history**
  ```bash
  # Check git history for exposed secrets
  git log --all --full-history -- .env.local
  
  # Use BFG Repo Cleaner if needed
  bfg --delete-files .env.local
  git reflog expire --expire=now --all
  git gc --prune=now --aggressive
  ```

### 🛡️ Code Security

- [ ] **Remove all console.log statements**
  ```bash
  # Search for console statements
  grep -r "console\." app/ components/ hooks/ lib/
  
  # Remove them or use environment-aware logging
  ```

- [ ] **Input Sanitization**
  - [ ] Install sanitization library
    ```bash
    npm install isomorphic-dompurify
    ```
  - [ ] Sanitize all user inputs before database insertion
  - [ ] Validate file uploads (type, size, content)
  - [ ] Use Zod schemas for validation

- [ ] **SQL Injection Prevention**
  - [ ] Use Supabase parameterized queries (already doing ✅)
  - [ ] Never concatenate user input into queries
  - [ ] Validate all query parameters

- [ ] **XSS Prevention**
  - [ ] Sanitize all user-generated content
  - [ ] Use React's default escaping (already doing ✅)
  - [ ] Add Content Security Policy headers

### 🔐 Authentication & Authorization

- [ ] **JWT Security**
  - [ ] Use strong JWT_SECRET (64 bytes minimum)
  - [ ] Set appropriate expiration (currently 7 days - consider reducing)
  - [ ] Validate JWT signature on every request
  - [ ] Implement token refresh mechanism
  - [ ] Invalidate tokens on password change

- [ ] **Password Security**
  - [ ] Increase bcrypt rounds to 12+ (currently 10)
  - [ ] Enforce strong password policy
  - [ ] Add password reset functionality
  - [ ] Implement account lockout after failed attempts

- [ ] **Session Management**
  - [ ] Implement session timeout
  - [ ] Add "remember me" functionality
  - [ ] Allow users to view/revoke active sessions
  - [ ] Clear sessions on logout

- [ ] **Role-Based Access Control**
  - [ ] Verify middleware correctly checks roles
  - [ ] Test teacher-only routes as student
  - [ ] Test student-only routes as teacher
  - [ ] Audit all API routes for proper authorization

### 🌐 API Security

- [ ] **Rate Limiting**
  ```bash
  npm install @upstash/ratelimit @upstash/redis
  ```
  - [ ] Add to `/api/auth/login` (prevent brute force)
  - [ ] Add to `/api/auth/register` (prevent spam)
  - [ ] Add to expensive operations (flashcard generation, etc.)
  - [ ] Configure appropriate limits per endpoint

- [ ] **CORS Configuration**
  - [ ] Update `pythonApi/app/config.py` with production domain
  - [ ] Add CORS headers to Next.js API routes
  - [ ] Test cross-origin requests
  - [ ] Restrict to specific origins (no wildcards)

- [ ] **Request Validation**
  - [ ] Validate all request bodies with Zod
  - [ ] Check Content-Type headers
  - [ ] Limit request body size
  - [ ] Validate URL parameters

- [ ] **Error Handling**
  - [ ] Never expose stack traces to users
  - [ ] Use generic error messages
  - [ ] Log detailed errors server-side
  - [ ] Implement error monitoring (Sentry)

### 🔒 Database Security

- [ ] **Supabase RLS (Row Level Security)**
  - [ ] Verify RLS enabled on all tables
  - [ ] Test policies with different user roles
  - [ ] Audit `users` table policies
  - [ ] Audit `messages` table policies
  - [ ] Audit `flashcards` table policies
  - [ ] Audit `notes` table policies

- [ ] **Connection Security**
  - [ ] Use SSL for database connections (Supabase default ✅)
  - [ ] Implement connection pooling
  - [ ] Monitor connection count
  - [ ] Set connection timeouts

- [ ] **Data Privacy**
  - [ ] Hash/encrypt sensitive data
  - [ ] Implement data retention policies
  - [ ] Add GDPR compliance features
  - [ ] Allow users to export/delete their data

### 🐳 Docker Security

- [ ] **Docker Images**
  - [ ] Use specific version tags (not `latest`)
  - [ ] Scan images for vulnerabilities
    ```bash
    docker scan qdrant/qdrant:v1.7.4
    ```
  - [ ] Use official images from trusted sources
  - [ ] Keep images updated

- [ ] **Container Configuration**
  - [ ] Add resource limits (CPU, memory)
  - [ ] Use read-only filesystems where possible
  - [ ] Drop unnecessary capabilities
  - [ ] Run as non-root user

- [ ] **Secrets Management**
  - [ ] Use Docker secrets for sensitive data
  - [ ] Never hard-code secrets in Dockerfile
  - [ ] Use environment variables from secure source

### 🌍 Network Security

- [ ] **HTTPS/TLS**
  - [ ] Enable HTTPS for all domains
  - [ ] Use valid SSL certificates
  - [ ] Redirect HTTP to HTTPS
  - [ ] Set HSTS headers

- [ ] **WebSocket Security**
  - [ ] Use WSS (WebSocket Secure) in production
  - [ ] Authenticate WebSocket connections
  - [ ] Validate all WebSocket messages
  - [ ] Implement rate limiting

- [ ] **Content Security Policy**
  ```typescript
  // Add to next.config.mjs
  headers: [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline';"
        }
      ]
    }
  ]
  ```

### 📊 Monitoring & Logging

- [ ] **Error Tracking**
  - [ ] Set up Sentry or similar
  - [ ] Track critical errors
  - [ ] Set up alerts for security events
  - [ ] Monitor failed login attempts

- [ ] **Audit Logging**
  - [ ] Log authentication events
  - [ ] Log authorization failures
  - [ ] Log data access patterns
  - [ ] Log admin actions

- [ ] **Security Monitoring**
  - [ ] Monitor for unusual activity
  - [ ] Set up intrusion detection
  - [ ] Track API usage patterns
  - [ ] Alert on suspicious behavior

### 🧪 Security Testing

- [ ] **Automated Testing**
  - [ ] Run `npm audit` and fix vulnerabilities
  - [ ] Run `npm audit fix` for auto-fixable issues
  - [ ] Set up Dependabot for automated updates
  - [ ] Add security tests to CI/CD

- [ ] **Manual Testing**
  - [ ] Test SQL injection vectors
  - [ ] Test XSS vulnerabilities
  - [ ] Test authentication bypass
  - [ ] Test authorization bypass
  - [ ] Test CSRF protection
  - [ ] Test file upload vulnerabilities

- [ ] **Penetration Testing**
  - [ ] Consider hiring security expert
  - [ ] Use OWASP ZAP or similar tools
  - [ ] Test API endpoints
  - [ ] Test authentication flow

### 📝 Documentation

- [ ] **Security Documentation**
  - [ ] Document security architecture
  - [ ] Document incident response plan
  - [ ] Document backup/recovery procedures
  - [ ] Document access control policies

- [ ] **Privacy Policy**
  - [ ] Create privacy policy
  - [ ] Create terms of service
  - [ ] Add cookie consent banner
  - [ ] Document data handling practices

### 🚨 Incident Response

- [ ] **Preparation**
  - [ ] Create incident response plan
  - [ ] Define security contacts
  - [ ] Set up communication channels
  - [ ] Prepare rollback procedures

- [ ] **Detection**
  - [ ] Set up monitoring alerts
  - [ ] Define security metrics
  - [ ] Create dashboards
  - [ ] Test alerting system

- [ ] **Response**
  - [ ] Document response procedures
  - [ ] Test backup restoration
  - [ ] Practice incident scenarios
  - [ ] Define escalation path

### ✅ Final Security Review

- [ ] Run security audit tool
  ```bash
  npm audit
  npx snyk test
  ```

- [ ] Review all checklist items above

- [ ] Get security review from team

- [ ] Document any security decisions/trade-offs

- [ ] Create post-deployment security monitoring plan

---

## 🔴 Critical Security Issues Found

Based on code audit, these MUST be fixed before deployment:

1. **Exposed API keys in .env files** - ROTATE IMMEDIATELY
2. **Weak JWT_SECRET** - Generate new 64-byte secret
3. **Console.log exposing sensitive data** - Remove all instances
4. **No rate limiting** - Add to auth endpoints minimum
5. **No input sanitization** - Add DOMPurify
6. **Hardcoded localhost URLs** - Use environment variables
7. **Build errors ignored** - Fix TypeScript errors
8. **No error monitoring** - Set up Sentry

---

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security Best Practices](https://nextjs.org/docs/app/building-your-application/security)
- [Supabase Security](https://supabase.com/docs/guides/auth/row-level-security)
- [npm audit documentation](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Snyk Vulnerability Database](https://snyk.io/vuln/)

---

**Last Updated**: November 21, 2025  
**Review Frequency**: Before every deployment  
**Next Review**: After fixing critical issues
