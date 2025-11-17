#!/bin/bash

LOCAL_DIR="/var/captures/"
REMOTE_DIR="/mnt/share/captures"
LOG_FILE="/var/captures/capture.log"
MAX_RETRIES=3

CURRENT_DATE=$(date +%Y-%m-%d)
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "[$CURRENT_DATE $TIMESTAMP] Starting capture..."

# Create local directory
mkdir -p "$LOCAL_DIR/$CURRENT_DATE"
LOCAL_IMAGE_PATH="$LOCAL_DIR/$CURRENT_DATE/$TIMESTAMP.jpg"

# Check if rpicam-still is hanging (running for more than 30 seconds)
if pgrep -x rpicam-still > /dev/null; then
    OLDEST_PID=$(ps -eo pid,etimes,comm | grep rpicam-still | awk '$2 > 30 {print $1}' | head -1)
    if [ -n "$OLDEST_PID" ]; then
        echo "[$TIMESTAMP] Killing hung rpicam-still process (PID: $OLDEST_PID)" | tee -a "$LOG_FILE"
        kill -9 "$OLDEST_PID"
        sleep 1
    fi
fi

# Attempt capture with retries
CAPTURE_SUCCESS=0
for i in $(seq 1 $MAX_RETRIES); do
    echo "[$TIMESTAMP] Capture attempt $i of $MAX_RETRIES" | tee -a "$LOG_FILE"
    
    if rpicam-still -o "$LOCAL_IMAGE_PATH" --nopreview --width 1920 --height 1080 --timeout 5000 2>&1 | tee -a "$LOG_FILE"; then
        # Verify the file was created and has reasonable size (> 1KB)
        if [ -f "$LOCAL_IMAGE_PATH" ] && [ $(stat -f%z "$LOCAL_IMAGE_PATH" 2>/dev/null || stat -c%s "$LOCAL_IMAGE_PATH") -gt 1024 ]; then
            echo "[$TIMESTAMP] Capture successful: $LOCAL_IMAGE_PATH" | tee -a "$LOG_FILE"
            CAPTURE_SUCCESS=1
            break
        else
            echo "[$TIMESTAMP] Capture failed: file missing or too small" | tee -a "$LOG_FILE"
        fi
    else
        echo "[$TIMESTAMP] rpicam-still command failed" | tee -a "$LOG_FILE"
    fi
    
    # Wait before retry
    if [ $i -lt $MAX_RETRIES ]; then
        sleep 2
    fi
done

if [ $CAPTURE_SUCCESS -eq 0 ]; then
    echo "[$TIMESTAMP] ERROR: Failed to capture image after $MAX_RETRIES attempts" | tee -a "$LOG_FILE"
    exit 1
fi

# Upload to remote (removed --ignore-existing to allow catch-up)
mkdir -p "$REMOTE_DIR/$CURRENT_DATE"
echo "[$TIMESTAMP] Syncing to remote..." | tee -a "$LOG_FILE"
if rsync -av "$LOCAL_DIR/$CURRENT_DATE/" "$REMOTE_DIR/$CURRENT_DATE/" 2>&1 | tee -a "$LOG_FILE"; then
    echo "[$TIMESTAMP] Sync successful" | tee -a "$LOG_FILE"
else
    echo "[$TIMESTAMP] WARNING: Sync failed, images saved locally for later upload" | tee -a "$LOG_FILE"
fi
