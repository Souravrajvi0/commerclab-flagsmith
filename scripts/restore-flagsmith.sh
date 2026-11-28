#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ ! -f .env.local.with-flagsmith.bak ]]; then
  echo "No backup .env.local.with-flagsmith.bak" >&2
  exit 1
fi
cp -f .env.local.with-flagsmith.bak .env.local
npm run build
if tmux has-session -t cl-ultimate 2>/dev/null; then
  tmux send-keys -t cl-ultimate:0.0 C-c
  sleep 1
  tmux send-keys -t cl-ultimate:0.0 'npm start' C-m
else
  tmux new-session -d -s cl-ultimate -c "$ROOT" -- npm start
fi
echo "CommerceLab restored WITH Flagsmith env."