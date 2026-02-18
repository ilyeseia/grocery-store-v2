#!/bin/bash

# Health Check Script for All Services
set -e

echo "🏥 Grocery Store Health Check"
echo "=================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo ""
echo "📊 Checking services status..."
docker-compose -f docker-compose.prod.yml ps

echo ""
echo "🔍 Testing endpoints..."

# Test PostgreSQL
echo -n "PostgreSQL: "
if docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${RED}❌ Unhealthy${NC}"
fi

# Test Backend
echo -n "Backend API: "
if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${RED}❌ Unhealthy${NC}"
fi

# Test Frontend
echo -n "Frontend: "
if curl -s http://localhost:80 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Healthy${NC}"
else
    echo -e "${RED}❌ Unhealthy${NC}"
fi

echo ""
echo "📊 Storage Usage:"
docker-compose -f docker-compose.prod.yml exec -T postgres du -sh /var/lib/postgresql/data

echo ""
echo "🚀 Quick Actions:"
echo "   ./scripts/logs.sh         - View all logs"
echo "   ./scripts/backup.sh       - Create database backup"
echo "   ./scripts/restart.sh      - Restart services"
