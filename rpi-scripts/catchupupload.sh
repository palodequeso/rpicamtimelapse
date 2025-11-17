#!/bin/bash

LOCAL_DIR="/var/captures/"
REMOTE_DIR="/mnt/share/captures"
LOG_FILE="/var/captures/catchup.log"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "[$TIMESTAMP] Starting catch-up upload..." | tee -a "$LOG_FILE"

# Check if remote directory is accessible
if [ ! -d "$REMOTE_DIR" ]; then
    echo "[$TIMESTAMP] ERROR: Remote directory not accessible: $REMOTE_DIR" | tee -a "$LOG_FILE"
    exit 1
fi

SYNC_COUNT=0
ERROR_COUNT=0

find "$LOCAL_DIR" -maxdepth 1 -type d -name "????-??-??" | while read -r date_dir; do
    date_name=$(basename "$date_dir")
    echo "[$TIMESTAMP] Syncing directory: $date_name" | tee -a "$LOG_FILE"
    
    mkdir -p "$REMOTE_DIR/$date_name"
    
    LOCAL_COUNT=$(find "$date_dir" -type f -name "*.jpg" | wc -l)
    
    if rsync -av --checksum "$date_dir/" "$REMOTE_DIR/$date_name/" 2>&1 | tee -a "$LOG_FILE"; then
        REMOTE_COUNT=$(find "$REMOTE_DIR/$date_name" -type f -name "*.jpg" | wc -l)
        echo "[$TIMESTAMP] Synced $date_name: $LOCAL_COUNT local files, $REMOTE_COUNT remote files" | tee -a "$LOG_FILE"
        SYNC_COUNT=$((SYNC_COUNT + 1))
    else
        echo "[$TIMESTAMP] ERROR: Failed to sync $date_name" | tee -a "$LOG_FILE"
        ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
done

echo "[$TIMESTAMP] Catch-up complete: $SYNC_COUNT directories synced, $ERROR_COUNT errors" | tee -a "$LOG_FILE"

if [ -f "$LOG_FILE" ] && [ $(stat -f%z "$LOG_FILE" 2>/dev/null || stat -c%s "$LOG_FILE") -gt 10485760 ]; then
    mv "$LOG_FILE" "$LOG_FILE.old"
    echo "[$TIMESTAMP] Log file rotated" | tee -a "$LOG_FILE"
fi
