#!/bin/bash
BASE_DIR="/var/captures/"
CURRENT_DATE=$(date +%Y-%m-%d)
DAILY_DIR="$BASE_DIR/$CURRENT_DATE"

echo "Checking for directory: $DAILY_DIR"

if [ -d "$DAILY_DIR" ]; then
    echo "Directory '$CURRENT_DATE' found. Searching for files created in the last 10 minutes..."
    RECENT_FILES=$(find "$DAILY_DIR" -type f -mmin -10 -print)

    if [ -n "$RECENT_FILES" ]; then
        echo "Found the following files created/modified in the last 10 minutes in '$DAILY_DIR':"
        echo "$RECENT_FILES" | while IFS= read -r file; do
            echo "- $file (Modified: $(stat -c %y "$file" | cut -d'.' -f1))"
        done
    else
        echo "No files found in '$DAILY_DIR' created/modified within the last 10 minutes."
        echo "Attempting reboot..."
        # Attempt to reboot the system
        sudo reboot || echo "Reboot command failed. Please check your permissions or system settings."
    fi
else
    echo "Error: Directory '$CURRENT_DATE' not found in '$BASE_DIR'."
    echo "Please ensure the base directory is correct and the daily directory exists."
fi

