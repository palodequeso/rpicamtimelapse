#!/bin/bash

LOCAL_DIR="/var/captures/"
REMOTE_DIR="/mnt/share/captures"

CURRENT_DATE=$(date +%Y-%m-%d)
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "$CURRENT_DATE $TIMESTAMP"

mkdir -p "$LOCAL_DIR/$CURRENT_DATE"
LOCAL_IMAGE_PATH="$LOCAL_DIR/$CURRENT_DATE/$TIMESTAMP.jpg"
# ensure any previous instance of rpicam-still is killed before starting a new capture
killall rpicam-still
rpicam-still -o "$LOCAL_IMAGE_PATH" --nopreview --width 1920 --height 1080

mkdir -p "$REMOTE_DIR/$CURRENT_DATE"
rsync --ignore-existing -r "$LOCAL_DIR/$CURRENT_DATE/" "$REMOTE_DIR/$CURRENT_DATE/"
