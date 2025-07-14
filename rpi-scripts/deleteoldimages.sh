#!/bin/bash
TARGET_DIR="/var/captures/"

if [[ ! -d "$TARGET_DIR" ]]; then
  echo "Error: Target directory '$TARGET_DIR' not found."
  exit 1
fi

echo "Searching for subdirectories in '$TARGET_DIR' older than 7 days..."

CURRENT_DATE_SECONDS=$(date +%s)
# 7 days * 24 hours/day * 60 minutes/hour * 60 seconds/minute = 604800 seconds
CUTOFF_DATE_SECONDS=$((CURRENT_DATE_SECONDS - (7 * 24 * 60 * 60)))

find "$TARGET_DIR" -maxdepth 1 -type d -name "*-*-*" | while IFS= read -r dir; do
  if [[ "$dir" == "$TARGET_DIR" ]]; then
    continue
  fi

  DIR_NAME=$(basename "$dir")

  if [[ ! "$DIR_NAME" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    echo "Warning: Skipping '$DIR_NAME' - not in YYYY-MM-DD format."
    continue
  fi

  if date -d "$DIR_NAME" &>/dev/null; then
      DIR_DATE_SECONDS=$(date -d "$DIR_NAME" +%s)
  elif gdate -d "$DIR_NAME" &>/dev/null; then
      DIR_DATE_SECONDS=$(gdate -d "$DIR_NAME" +%s)
  else
      echo "Error: 'date -d' or 'gdate -d' command not found or not working. Cannot process date for '$DIR_NAME'."
      continue
  fi

  if [[ "$DIR_DATE_SECONDS" -lt "$CUTOFF_DATE_SECONDS" ]]; then
    echo "Deleting old directory: $dir"
    rm -rf "$dir"
  else
    echo "Keeping recent directory: $dir"
  fi
done

echo "Script finished."
