# Pre-Deployment Quick Fixes (Windows PowerShell)
# Run this script to address critical security issues before deployment

Write-Host "🔒 EduBridge Pre-Deployment Security Fixes" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check for .env files in git
Write-Host "📁 Checking for exposed .env files..."
$envFiles = git ls-files | Select-String -Pattern "\.env$|\.env\.local$"
if ($envFiles) {
    Write-Host "❌ CRITICAL: .env files found in git!" -ForegroundColor Red
    Write-Host "   Run: git rm --cached .env.local pythonApi/.env"
    Write-Host "   Then commit the removal"
} else {
    Write-Host "✅ No .env files in git" -ForegroundColor Green
}
Write-Host ""

# 2. Check if .env.example exists
Write-Host "📝 Checking for .env.example files..."
if (Test-Path ".env.example") {
    Write-Host "✅ .env.example exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env.example missing (should be created)" -ForegroundColor Yellow
}

if (Test-Path "pythonApi\.env.example") {
    Write-Host "✅ pythonApi\.env.example exists" -ForegroundColor Green
} else {
    Write-Host "❌ pythonApi\.env.example missing" -ForegroundColor Red
}
Write-Host ""

# 3. Generate new JWT_SECRET
Write-Host "🔑 Generating new JWT_SECRET..."
$bytes = New-Object byte[] 64
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$newJwtSecret = [System.BitConverter]::ToString($bytes).Replace("-","").ToLower()
Write-Host "   New JWT_SECRET (save this securely):" -ForegroundColor Yellow
Write-Host "   $newJwtSecret" -ForegroundColor Green
Write-Host ""

# 4. Check for console.log
Write-Host "🔍 Scanning for console.log statements..."
$consoleCount = (Select-String -Path "app\**\*.ts", "app\**\*.tsx", "components\**\*.ts", "components\**\*.tsx", "hooks\**\*.ts", "lib\**\*.ts" -Pattern "console\." -ErrorAction SilentlyContinue | Measure-Object).Count
if ($consoleCount -gt 0) {
    Write-Host "❌ Found $consoleCount console statements" -ForegroundColor Red
    Write-Host "   Review and remove before deployment"
} else {
    Write-Host "✅ No console statements found" -ForegroundColor Green
}
Write-Host ""

# 5. Check TypeScript build
Write-Host "🔨 Checking TypeScript compilation..."
try {
    $buildOutput = npm run build 2>&1 | Out-String
    if ($buildOutput -match "error") {
        Write-Host "❌ TypeScript errors found" -ForegroundColor Red
        Write-Host "   Fix errors before deployment"
    } else {
        Write-Host "✅ TypeScript compiles cleanly" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Could not run build check" -ForegroundColor Yellow
}
Write-Host ""

# 6. Check npm audit
Write-Host "🔒 Running npm security audit..."
$auditOutput = npm audit --production 2>&1 | Out-String
if ($auditOutput -match "found 0 vulnerabilities") {
    Write-Host "✅ No vulnerabilities found" -ForegroundColor Green
} else {
    Write-Host "⚠️  Vulnerabilities found" -ForegroundColor Yellow
    Write-Host "   Run: npm audit fix"
}
Write-Host ""

# 7. Check for hardcoded localhost
Write-Host "🌐 Checking for hardcoded localhost URLs..."
$localhostCount = (Select-String -Path "app\**\*.ts", "app\**\*.tsx", "components\**\*.ts", "components\**\*.tsx", "hooks\**\*.ts", "lib\**\*.ts" -Pattern "localhost:" -ErrorAction SilentlyContinue | Measure-Object).Count
if ($localhostCount -gt 0) {
    Write-Host "⚠️  Found $localhostCount hardcoded localhost references" -ForegroundColor Yellow
    Write-Host "   Review and replace with environment variables"
} else {
    Write-Host "✅ No hardcoded localhost URLs" -ForegroundColor Green
}
Write-Host ""

# 8. Summary
Write-Host "📊 SUMMARY" -ForegroundColor Cyan
Write-Host "==========" -ForegroundColor Cyan
Write-Host ""
Write-Host "Critical Actions Required:"
Write-Host "1. ✅ Copy .env.example to .env.local"
Write-Host "2. ✅ Set new JWT_SECRET (shown above)"
Write-Host "3. ✅ Rotate all API keys (Supabase, OpenAI, Groq, Gemini, Cloudinary)"
Write-Host "4. ⚠️  Remove console.log statements ($consoleCount found)"
Write-Host "5. ⚠️  Fix TypeScript build errors"
Write-Host "6. ⚠️  Replace hardcoded localhost URLs ($localhostCount found)"
Write-Host "7. ✅ Review DEPLOYMENT_READINESS_REPORT.md"
Write-Host "8. ✅ Complete SECURITY_CHECKLIST.md"
Write-Host ""
Write-Host "Next Steps:"
Write-Host "1. Read DEPLOYMENT_READINESS_REPORT.md"
Write-Host "2. Follow SECURITY_CHECKLIST.md"
Write-Host "3. Set environment variables in deployment platform"
Write-Host "4. Test thoroughly in staging environment"
Write-Host "5. Deploy to production"
Write-Host ""
Write-Host "Pre-deployment check complete!" -ForegroundColor Green
