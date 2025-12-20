#!/bin/bash
# ==============================================================================
# SSL Certificate Setup Script using Let's Encrypt
# ==============================================================================
# This script sets up SSL certificates for your domains using Certbot
# Run this AFTER you have pointed your domains to your server's IP
# ==============================================================================

set -e

echo "🔒 EduBridge SSL Certificate Setup"
echo "==================================="
echo ""

# Configuration
DOMAINS=${DOMAINS:-"edubridge.com www.edubridge.com api.edubridge.com admin.edubridge.com"}
EMAIL=${EMAIL:-"admin@edubridge.com"}
STAGING=${STAGING:-0}  # Set to 1 for testing

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root or with sudo${NC}"
    exit 1
fi

# Check if Docker is running
if ! docker ps > /dev/null 2>&1; then
    echo -e "${RED}Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

echo "📋 Configuration:"
echo "   Domains: $DOMAINS"
echo "   Email: $EMAIL"
echo "   Staging Mode: $STAGING"
echo ""

# Create directories
echo "📁 Creating directories..."
mkdir -p certbot/conf
mkdir -p certbot/www
mkdir -p ssl

# Generate domain arguments for certbot
DOMAIN_ARGS=""
for domain in $DOMAINS; do
    DOMAIN_ARGS="$DOMAIN_ARGS -d $domain"
done

# Staging flag
STAGING_ARG=""
if [ "$STAGING" = "1" ]; then
    STAGING_ARG="--staging"
    echo -e "${YELLOW}⚠️  Using Let's Encrypt staging server (for testing)${NC}"
fi

# Obtain certificate
echo ""
echo "🔐 Obtaining SSL certificate from Let's Encrypt..."
echo "   This may take a few minutes..."
echo ""

docker-compose run --rm certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    $STAGING_ARG \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    $DOMAIN_ARGS

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Certificate obtained successfully!${NC}"
    
    # Copy certificates to ssl directory for easier access
    echo ""
    echo "📋 Copying certificates..."
    
    for domain in $DOMAINS; do
        # Use the first domain as the certificate name
        CERT_NAME=$(echo $DOMAINS | awk '{print $1}')
        break
    done
    
    mkdir -p ssl/$CERT_NAME
    cp -L certbot/conf/live/$CERT_NAME/fullchain.pem ssl/$CERT_NAME/
    cp -L certbot/conf/live/$CERT_NAME/privkey.pem ssl/$CERT_NAME/
    
    echo -e "${GREEN}✅ Certificates copied to ssl/$CERT_NAME/${NC}"
    
    # Update nginx configuration
    echo ""
    echo "🔧 Updating Nginx configuration..."
    
    # Reload Nginx
    docker-compose exec nginx nginx -s reload
    
    echo -e "${GREEN}✅ Nginx reloaded${NC}"
    
    # Show certificate info
    echo ""
    echo "📜 Certificate Information:"
    docker-compose run --rm certbot certificates
    
    echo ""
    echo -e "${GREEN}✨ SSL setup complete!${NC}"
    echo ""
    echo "Your site is now accessible via HTTPS:"
    for domain in $DOMAINS; do
        echo "   https://$domain"
    done
    
    echo ""
    echo "📅 Certificate Auto-Renewal:"
    echo "   Certificates will auto-renew via the certbot container"
    echo "   Renewal check runs twice daily"
    
else
    echo -e "${RED}❌ Failed to obtain certificate${NC}"
    echo ""
    echo "Troubleshooting:"
    echo "1. Ensure your domains point to this server's IP"
    echo "2. Check firewall allows ports 80 and 443"
    echo "3. Verify DNS propagation: dig $CERT_NAME"
    echo "4. Check Docker logs: docker-compose logs nginx certbot"
    echo ""
    echo "For testing, run with STAGING=1 to avoid rate limits:"
    echo "   STAGING=1 ./setup-ssl.sh"
    exit 1
fi

# Set up renewal cron job (optional)
echo ""
read -p "Set up automatic certificate renewal check (recommended)? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    # Add cron job to renew certificates twice daily
    CRON_CMD="0 0,12 * * * cd $(pwd) && docker-compose restart certbot"
    (crontab -l 2>/dev/null; echo "$CRON_CMD") | crontab -
    echo -e "${GREEN}✅ Cron job added for automatic renewal${NC}"
fi

echo ""
echo "🎉 All done! Your site is now secured with HTTPS."
