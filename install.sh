#!/bin/sh
# Copies this folder to ~/.claude/skills/faceless-story-studio (skips generated output).
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DST="$HOME/.claude/skills/faceless-story-studio"
mkdir -p "$DST"
cd "$SRC"
tar --exclude=./out --exclude=./stories --exclude=./node_modules --exclude=./.env --exclude='*/out' --exclude='*/raw' --exclude='*.silent.mp4' -cf - . | (cd "$DST" && tar -xf -)
echo "Installed to $DST"
echo "Next: cd \"$DST\" && node scripts/doctor.mjs"
