#!/bin/sh
# Screenshot chosen scenes at 2x, three per row.
# usage: tools/shot.sh out.png "scenes-jobs.js,scenes-x.js" "key:region:time,key:region,..." [rows]
here="$(cd "$(dirname "$0")" && pwd)"
rows=${4:-4}
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --hide-scrollbars --virtual-time-budget=3000 --window-size=1928,$((rows*404)) --screenshot="$1" "file://$here/closeups.html?files=$2&list=$3" >/dev/null 2>&1
ls -la "$1"
