#!/usr/bin/env bash
# usage: tools/sheet.sh <subject>/<file> [port=8765]   (from the repo root, with `python -m http.server <port>` running there)
# Writes .context/sheets/<subject>-<file>.png: every step of that lesson's scene with its text, and the lesson page at phone width.
set -euo pipefail
lesson=$1; port=${2:-8765}; name=${lesson//\//-}; out="$(pwd -W 2>/dev/null || pwd)/.context/sheets"
mkdir -p .context/sheets; rm -rf "$out/profile-$port"   # a kept profile serves yesterday's scene.js from its cache
edge="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
steps=$(grep -c "name:" "${lesson%%/*}/lessons/${lesson#*/}.js")
shot() { "$edge" --headless=new --disable-gpu --hide-scrollbars --window-size="$2" --virtual-time-budget=5000 --user-data-dir="$out/profile-$port" --screenshot="$out/$1.png" "$3" >/dev/null 2>&1; echo "$out/$1.png"; }
shot "$name" "1500,$(( (steps + 2) / 3 * 480 + 80 ))" "http://127.0.0.1:$port/tools/sheet.html#$lesson"
shot "$name-phone" "500,1500" "http://127.0.0.1:$port/${lesson%%/*}/lessons/${lesson#*/}.html"
