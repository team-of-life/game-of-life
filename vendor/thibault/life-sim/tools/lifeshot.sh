#!/bin/sh
# Screenshot whole home scenes. usage: tools/lifeshot.sh out.png "files.js,..." '<JSON list of states>' [t] [width] [height]
here="$(cd "$(dirname "$0")" && pwd)"
enc=$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$3")
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --hide-scrollbars --virtual-time-budget=4000 --window-size=${5:-1980},${6:-1260} --screenshot="$1" "file://$here/life.html?files=$2&t=${4:-9}&s=$enc" >/dev/null 2>&1
ls -la "$1"
