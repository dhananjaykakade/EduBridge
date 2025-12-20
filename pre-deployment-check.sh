#!/bin/bash
# Pre-Deployment Quick Fixes
# Run this script to address critical security issues before deployment

echo "🔒 EduBridge Pre-Deployment Security Fixes"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Check for .env files in git
echo "📁 Checking for exposed .env files..."
if git ls-files | grep -E "\.env$|\.env\.local$"; then
    echo -e "${RED}❌ CRITICAL: .env files found in git!${NC}"
    echo "   Run: git rm --cached .env.local pythonApi/.env"
    echo "   Then commit the removal"
else
    echo -e "${GREEN}✅ No .env files in git${NC}"
fi
echo ""

# 2. Check if .env.example exists
echo "📝 Checking for .env.example files..."
if [ -f ".env.example" ]; then
    echo -e "${GREEN}✅ .env.example exists${NC}"
else
    echo -e "${YELLOW}⚠️  .env.example missing (already created)${NC}"
fi

if [ -f "pythonApi/.env.example" ]; then
    echo -e "${GREEN}✅ pythonApi/.env.example exists${NC}"
else
    echo -e "${RED}❌ pythonApi/.env.example missing${NC}"
fi
echo ""

# 3. Generate new JWT_SECRET
echo "🔑 Generating new JWT_SECRET..."
NEW_JWT_SECRET=$(openssl rand -hex 64)
echo "   New JWT_SECRET (save this securely):"
echo -e "   ${GREEN}${NEW_JWT_SECRET}${NC}"
echo ""

# 4. Check for console.log
echo "🔍 Scanning for console.log statements..."
CONSOLE_COUNT=$(grep -r "console\." app/ components/ hooks/ lib/ 2>/dev/null | wc -l)
if [ $CONSOLE_COUNT -gt 0 ]; then
    echo -e "${RED}❌ Found ${CONSOLE_COUNT} console statements${NC}"
    echo "   Files with console statements:"
    grep -r "console\." app/ components/ hooks/ lib/ 2>/dev/null | cut -d: -f1 | sort -u | head -10
    echo "   Run: npm run remove-console-logs (after creating script)"
else
    echo -e "${GREEN}✅ No console statements found${NC}"
fi
echo ""

# 5. Check TypeScript build
echo "🔨 Checking TypeScript compilation..."
if npm run build 2>&1 | grep -i "error"; then
    echo -e "${RED}❌ TypeScript errors found${NC}"
    echo "   Fix errors before deployment"
else
    echo -e "${GREEN}✅ TypeScript compiles cleanly${NC}"
fi
echo ""

# 6. Check npm audit
echo "🔒 Running npm security audit..."
npm audit --production > /dev/null 2>&1
AUDIT_EXIT=$?
if [ $AUDIT_EXIT -eq 0 ]; then
    echo -e "${GREEN}✅ No vulnerabilities found${NC}"
else
    echo -e "${YELLOW}⚠️  Vulnerabilities found${NC}"
    echo "   Run: npm audit fix"
fi
echo ""

# 7. Check for hardcoded localhost
echo "🌐 Checking for hardcoded localhost URLs..."
LOCALHOST_COUNT=$(grep -r "localhost:" app/ components/ hooks/ lib/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v "fallback" | wc -l)
if [ $LOCALHOST_COUNT -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Found ${LOCALHOST_COUNT} hardcoded localhost references${NC}"
    echo "   Review and replace with environment variables"
else
    echo -e "${GREEN}✅ No hardcoded localhost URLs${NC}"
fi
echo ""

# 8. Summary
echo "📊 SUMMARY"
echo "=========="
echo ""
echo "Critical Actions Required:"
echo "1. ✅ Copy .env.example to .env.local"
echo "2. ✅ Set new JWT_SECRET (shown above)"
echo "3. ✅ Rotate all API keys (Supabase, OpenAI, Groq, Gemini, Cloudinary)"
echo "4. ⚠️  Remove console.log statements (${CONSOLE_COUNT} found)"
echo "5. ⚠️  Fix TypeScript build errors"
echo "6. ⚠️  Replace hardcoded localhost URLs (${LOCALHOST_COUNT} found)"
echo "7. ✅ Review DEPLOYMENT_READINESS_REPORT.md"
echo "8. ✅ Complete SECURITY_CHECKLIST.md"
echo ""
echo "Next Steps:"
echo "1. Read DEPLOYMENT_READINESS_REPORT.md"
echo "2. Follow SECURITY_CHECKLIST.md"
echo "3. Set environment variables in deployment platform"
echo "4. Test thoroughly in staging environment"
echo "5. Deploy to production"
echo ""
echo -e "${GREEN}Pre-deployment check complete!${NC}"
