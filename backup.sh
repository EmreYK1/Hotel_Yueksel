#!/bin/bash

# Hotel Yüksel - Database Backup Script
# Erstellt automatische Backups der MySQL-Datenbank

# Konfiguration aus .env laden
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Variablen
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/hotel_yuksel_$TIMESTAMP.sql"
CONTAINER_NAME="hotel-db"
DB_NAME=${MYSQL_DATABASE:-hoteldb}
DB_PASSWORD=${MYSQL_ROOT_PASSWORD:-hotel123}

# Backup-Verzeichnis erstellen
mkdir -p $BACKUP_DIR

echo "🔄 Starte Backup..."
echo "Zeitstempel: $TIMESTAMP"
echo "Datenbank: $DB_NAME"

# Backup erstellen
docker exec $CONTAINER_NAME mysqldump -u root -p$DB_PASSWORD $DB_NAME > $BACKUP_FILE

# Prüfen ob erfolgreich
if [ $? -eq 0 ]; then
    echo "✅ Backup erfolgreich: $BACKUP_FILE"
    
    # Dateigröße anzeigen
    SIZE=$(du -h $BACKUP_FILE | cut -f1)
    echo "📦 Größe: $SIZE"
    
    # Alte Backups löschen (älter als 30 Tage)
    echo "🧹 Lösche alte Backups (älter als 30 Tage)..."
    find $BACKUP_DIR -name "*.sql" -type f -mtime +30 -delete
    
    # Anzahl verbleibender Backups
    COUNT=$(ls -1 $BACKUP_DIR/*.sql 2>/dev/null | wc -l)
    echo "📁 Verbleibende Backups: $COUNT"
else
    echo "❌ Backup fehlgeschlagen!"
    exit 1
fi

echo "✅ Fertig!"
