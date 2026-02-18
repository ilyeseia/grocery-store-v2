#!/bin/bash

# Update and Rebuild Services
set -e

echo "🔄 Grocery Store Update Script"
echo "=================================="

echo "📥 Pulling latest code..."
git pull

echo "🏗️  Rebuilding images..."
docker-compose -f docker-compose.prod.yml build --no-cache

echo "🛑 Stopping services..."
docker-compose -f docker-compose.prod.yml down

echo "🚀 Starting updated services..."
./scripts/start.sh

echo "✅ Update complete!"
echo "📊 Watch logs: ./scripts/logs.sh"
