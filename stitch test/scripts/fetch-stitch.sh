#!/bin/bash
# Fetch Stitch HTML with proper redirect handling

URL="$1"
OUTPUT="$2"

curl -L -H "User-Agent: Mozilla/5.0" \
  -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" \
  "$URL" -o "$OUTPUT"
