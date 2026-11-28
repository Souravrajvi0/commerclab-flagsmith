#!/usr/bin/env bash
# Snapshot .env.local, disable Flagsmith for the storefront, rebuild, restart prod server.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ ! -f .env.local ]]; then
  echo "Missing .env.local — copy from .env.example first." >&2
  exit 1
fi
cp -f .env.local .env.local.with-flagsmith.bak
# Strip or blank public + server flag keys
awk '
  /^FLAGSMITH_ENVIRONMENT_KEY=/ { print "FLAGSMITH_ENVIRONMENT_KEY="; next }
  /^NEXT_PUBLIC_FLAGSMITH_API_URL=/ { print "NEXT_PUBLIC_FLAGSMITH_API_URL="; next }
  { print }
' .env.local.with-flagsmith.bak > .env.local
npm run build
if tmux has-session -t cl-ultimate 2>/dev/null; then
  tmux send-keys -t cl-ultimate:0.0 C-c
  sleep 1
  tmux send-keys -t cl-ultimate:0.0 'npm start' C-m
else
  tmux new-session -d -s cl-ultimate -c "$ROOT" -- npm start
fi
echo "CommerceLab running WITHOUT Flagsmith. Restore: cp .env.local.with-flagsmith.bak .env.local && npm run build"