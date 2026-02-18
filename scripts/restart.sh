#!/bin/bash

# Restart all services
echo "🔄 Restarting services..."
./scripts/stop.sh
sleep 5
./scripts/start.sh
echo "✅ Services restarted"
