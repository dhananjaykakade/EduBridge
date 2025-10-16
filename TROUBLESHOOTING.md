# EduBridge Troubleshooting Guide

## Database Connection Issues

### "fetch failed" Error

This error typically indicates network connectivity issues between your application and Supabase.

#### Quick Diagnosis
```bash
# Check overall health
curl http://localhost:3000/api/health

# Check detailed database health
curl http://localhost:3000/api/health/database

# Run comprehensive diagnostics
curl http://localhost:3000/api/health/diagnostics
```

#### Common Causes & Solutions

1. **Missing Environment Variables**
   ```bash
   # Check if variables are set
   echo $NEXT_PUBLIC_SUPABASE_URL
   echo $SUPABASE_SERVICE_ROLE_KEY
   ```
   
   **Solution**: Ensure `.env.local` contains:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

2. **Network Connectivity Issues**
   - Check internet connection
   - Verify firewall settings
   - Test DNS resolution: `nslookup your-project.supabase.co`

3. **Incorrect Supabase URL**
   - Verify URL format: `https://[project-id].supabase.co`
   - Check for typos in project ID
   - Ensure URL doesn't have trailing slashes

4. **Invalid Service Role Key**
   - Verify key starts with `eyJ`
   - Check key hasn't been regenerated in Supabase dashboard
   - Ensure using service role key, not anon key

#### Health Check Status Codes

| Code | Status | Meaning |
|------|--------|---------|
| 200 | Healthy | All systems operational |
| 207 | Degraded | Partial functionality |
| 503 | Unhealthy | Critical systems down |

### Authentication Errors

#### "Auth session missing!" Error

This is **EXPECTED** behavior in health checks. The auth service is working correctly.

**Why this happens:**
- Health checks run without user sessions
- Supabase correctly reports no active session
- This indicates the auth service is operational

**When to worry:**
- Only if accompanied by connection failures
- If registration/login actually fails for users

## Registration Issues

### Debugging Registration Failures

1. **Check Health Status First**
   ```bash
   curl http://localhost:3000/api/health/database
   ```

2. **Test Registration Endpoint**
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "role": "student",
       "name": "Test User",
       "email": "test@example.com",
       "password": "testpassword123",
       "subjects": "Mathematics",
       "anonymousName": "TestStudent123"
     }'
   ```

3. **Check Server Logs**
   - Look for detailed error messages in console
   - Check for environment variable warnings

### Common Registration Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Server configuration error" | Missing env vars | Set SUPABASE_URL and SERVICE_KEY |
| "Database connection error" | Network/connectivity | Check internet and Supabase status |
| "User with this email already exists" | Duplicate email | Use different email or check database |
| "Validation failed" | Invalid input data | Check required fields and formats |

## Performance Issues

### Slow Response Times

1. **Check Memory Usage**
   ```bash
   curl http://localhost:3000/api/health | jq '.system.memory'
   ```

2. **Monitor Database Response Times**
   ```bash
   curl http://localhost:3000/api/health/database | jq '.checks.connection.responseTime'
   ```

3. **Run Diagnostics**
   ```bash
   curl http://localhost:3000/api/health/diagnostics
   ```

## Monitoring & Alerts

### Automated Health Checks

Use the CLI script for monitoring:
```bash
# Basic check
node scripts/health-check.js

# Detailed check
node scripts/health-check.js --detailed

# For CI/CD (exits with error code on failure)
node scripts/health-check.js && echo "System healthy" || echo "System unhealthy"
```

### Web Dashboard

Visit: `http://localhost:3000/admin/health`

Features:
- Real-time status monitoring
- Auto-refresh every 30 seconds
- Detailed service breakdowns
- Memory usage visualization

## Emergency Procedures

### Complete System Failure

1. **Check Environment Variables**
   ```bash
   # Verify all required vars are set
   env | grep SUPABASE
   ```

2. **Test Basic Connectivity**
   ```bash
   # Test if Supabase is reachable
   curl -I https://your-project.supabase.co/rest/v1/
   ```

3. **Restart Application**
   ```bash
   # Kill and restart Next.js
   pkill -f next
   npm run dev
   ```

4. **Check Supabase Status**
   - Visit: https://status.supabase.com/
   - Check your project dashboard
   - Verify project isn't paused

### Database Recovery

If database becomes completely inaccessible:

1. **Verify Supabase Project Status**
   - Login to Supabase dashboard
   - Check project health
   - Verify billing status

2. **Test with Fresh Client**
   ```javascript
   // Test in browser console
   const { createClient } = supabase;
   const client = createClient('your-url', 'your-key');
   client.from('users').select('*').limit(1);
   ```

3. **Contact Support**
   - If Supabase-side issues persist
   - Provide health check outputs
   - Include error logs and diagnostics

## Useful Commands

```bash
# Quick health check
curl -s http://localhost:3000/api/health | jq '.status'

# Database connectivity test
curl -s http://localhost:3000/api/health/database | jq '.checks.connection'

# Full system diagnostics
curl -s http://localhost:3000/api/health/diagnostics | jq '.summary'

# Memory usage check
curl -s http://localhost:3000/api/health | jq '.system.memory'

# Check all service statuses
curl -s http://localhost:3000/api/health | jq '.checks'
```

## Getting Help

1. **Check this troubleshooting guide first**
2. **Run diagnostics and collect output**
3. **Check server logs for detailed errors**
4. **Test with health check endpoints**
5. **Verify environment configuration**

For persistent issues, provide:
- Health check outputs
- Diagnostic results
- Server logs
- Environment details (without sensitive keys)
