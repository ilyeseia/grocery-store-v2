#!/bin/bash

# Stop all services
echo "🛑 Stopping services..."
docker-compose -f docker-compose.prod.yml down
echo "✅ Services stopped"
