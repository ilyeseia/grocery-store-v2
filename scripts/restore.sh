#!/bin/bash

# Restore PostgreSQL Database
set -e

if [ -z "$1" ]; then
    echo "❌ Usage: $0 <backup_file.sql.gz>"
    echo "Example: $0 backups/grocery_backup_20240218_120000.sql.gz"
    exit 1
fi

BACKUP_FILE=$1
export $(cat .env.production | xargs)

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "🔄 Restoring database from: $BACKUP_FILE"
echo "⚠️  This will replace all existing data!"
read -p "Are you sure? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "❌ Restore cancelled"
    exit 0
fi

echo "📊 Restoring database..."

# Uncompress and restore
gunzip -c "$BACKUP_FILE" | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U "$POSTGRES_USER" "$POSTGRES_DB"

echo "✅ Database restored successfully"
