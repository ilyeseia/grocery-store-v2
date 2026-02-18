#!/bin/bash

# Backup PostgreSQL Database
set -e

echo "💾 Grocery Store Database Backup"
echo "=================================="

# Load environment variables
export $(cat .env.production | xargs)

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/grocery_backup_$TIMESTAMP.sql"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

echo "📊 Creating backup: $BACKUP_FILE"

# Run pg_dump
docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > "$BACKUP_FILE"

# Compress the backup
gzip "$BACKUP_FILE"
BACKUP_FILE="${BACKUP_FILE}.gz"

echo "✅ Backup created: $BACKUP_FILE"

# Cleanup old backups (keep last 30 days)
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete

echo "🧹 Old backups cleaned up (last 30 days kept)"

echo "📊 Backup size: $(du -h "$BACKUP_FILE" | cut -f1)"
echo ""
echo "📄 To restore:"
echo "  gunzip -c $BACKUP_FILE | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U $POSTGRES_USER $POSTGRES_DB"
