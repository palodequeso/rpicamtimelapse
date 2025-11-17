#!/bin/bash
# Rotate log files to prevent them from growing too large

LOG_DIR="/var/captures"
MAX_SIZE=10485760  # 10MB in bytes
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

rotate_log() {
    local log_file=$1
    
    if [ -f "$log_file" ]; then
        local size=$(stat -f%z "$log_file" 2>/dev/null || stat -c%s "$log_file")
        if [ "$size" -gt "$MAX_SIZE" ]; then
            echo "Rotating $log_file (size: $size bytes)"
            # Keep last 5 rotations
            [ -f "$log_file.4" ] && rm "$log_file.4"
            [ -f "$log_file.3" ] && mv "$log_file.3" "$log_file.4"
            [ -f "$log_file.2" ] && mv "$log_file.2" "$log_file.3"
            [ -f "$log_file.1" ] && mv "$log_file.1" "$log_file.2"
            mv "$log_file" "$log_file.1"
            touch "$log_file"
            echo "[$TIMESTAMP] Log rotated" >> "$log_file"
        fi
    fi
}

# Rotate all log files
rotate_log "$LOG_DIR/capture.log"
rotate_log "$LOG_DIR/catchup.log"

# Clean up old cron logs if they exist in home directory
# These are the logs referenced in the README
for log in ~/capture.log ~/rebootcheck.log ~/crondelete.log; do
    rotate_log "$log"
done

echo "Log rotation complete"
