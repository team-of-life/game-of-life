#!/bin/sh
# Screenshot a parts sheet. Open the PNG and look at it before saying a part is done.
# usage: tools/partshot.sh out.png "parts-a.js,parts-b.js" "group,group" ["wa,sa"] ["extra=query&q=text"] [width] [height]
here="$(cd "$(dirname "$0")" && pwd)"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --hide-scrollbars --virtual-time-budget=4000 --window-size=${6:-1980},${7:-1400} --screenshot="$1" "file://$here/parts.html?files=$2&group=$3&th=${4:-wa}&$5" >/dev/null 2>&1
ls -la "$1"
