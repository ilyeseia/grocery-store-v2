#!/bin/bash

# View logs from all services
echo "📋 Grocery Store Logs"
echo "========================"

if [ -z "$1" ]; then
    echo "Showing logs from all services..."
    docker-compose -f docker-compose.prod.yml logs -f
else
    echo "Showing logs from $1..."
    docker-compose -f docker-compose.prod.yml logs -f "$1"
fi
