#!/bin/bash

# Grocery Store Deployment Script
# This script starts the application using Docker Compose

set -e

echo "🚀 Grocery Store Deployment Script"
echo "=================================="

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo "⚠️  Warning: .env.production not found"
    echo "Creating from .env.example..."
    cp .env.example .env.production
    echo "✅ .env.production created. Please edit it before running again!"
    exit 1
fi

# Load environment variables
export $(cat .env.production | xargs)

# Check for .env.production in the required paths
if grep -q "CHANGE_ME" .env.production; then
    echo "❌ Error: Please update the placeholder values in .env.production"
    echo "Change:"
    echo "  - POSTGRES_PASSWORD"
    echo "  - JWT_SECRET"
    exit 1
fi

echo "📋 Environment: $NODE_ENV"
echo "🔐 Database: $POSTGRES_DB"

# Note: Ports 80 and 5432 are NOT exposed
# Only accessible via Tailscale tunnel

echo "🏗️  Starting services..."
docker-compose down
docker-compose up -d

echo "⏳ Waiting for services to be healthy..."
sleep 30

echo "🏥 Checking service health..."
docker-compose ps

echo "✅ Deployment complete!"
echo ""
echo "⚠️ Ports 80 and 5432 are NOT exposed to localhost"
echo "   Only accessible via Tailscale tunnel"
echo ""
echo "📍 Access via Tailscale:"
echo "   1. Ensure Tailscale is running (tailscale up)"
echo "   2. Go to Tailscale Dashboard"
echo "   3. Find the service named 'grocery-pos'"
echo "   4. Click to access (HTTPS encrypted)"
echo ""
echo "   📊 View logs:"
echo "   docker-compose logs -f"
echo ""
echo "   🧪 Run health check:"
echo "   ./scripts/health-check.sh"
