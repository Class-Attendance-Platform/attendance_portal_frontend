#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

usage() {
  cat <<'EOF'
HSTU Attendance Portal — Electron Desktop Helper

Usage:
  ./desktop.sh        Rebuild web bundle with latest changes + launch Electron
  ./desktop.sh run    Rebuild web bundle with latest changes + launch Electron
  ./desktop.sh dev    Start web dev server (npm run dev) + Electron live-reload
  ./desktop.sh clean  Remove web-build/

Environment variables:
  PORTAL_API_URL      Override default backend URL at launch
                      (default: http://localhost:8000)
EOF
}

log() {
  printf '\033[1;32m==>\033[0m %s\n' "$*"
}

err() {
  printf '\033[1;31m[error]\033[0m %s\n' "$*" >&2
  exit 1
}

ensure_deps() {
  command -v node >/dev/null 2>&1 || err "Missing required tool: node"
  command -v npm >/dev/null 2>&1 || err "Missing required tool: npm"
  if [[ ! -d "$SCRIPT_DIR/node_modules/electron" ]]; then
    log "Installing npm dependencies (including Electron)..."
    npm install
  fi
}

CMD="${1:-run}"
shift || true

case "$CMD" in
  -h|--help|help)
    usage
    ;;
  run)
    ensure_deps
    log "Rebuilding web bundle -> web-build/..."
    npm run build
    log "Launching Electron..."
    exec npx electron desktop/main.js
    ;;
  dev)
    ensure_deps
    DEV_URL="${PORTAL_DEV_URL:-http://localhost:8081}"
    log "Starting web dev server..."
    npm run dev &
    EXPO_PID=$!
    cleanup() {
      kill "$EXPO_PID" 2>/dev/null || true
    }
    trap cleanup EXIT INT TERM

    log "Waiting for $DEV_URL..."
    for _ in $(seq 1 60); do
      if curl -fsS "$DEV_URL" >/dev/null 2>&1; then
        break
      fi
      sleep 1
    done

    log "Launching Electron against $DEV_URL..."
    PORTAL_DEV_URL="$DEV_URL" npx electron desktop/main.js
    ;;
  clean)
    log "Cleaning web-build/..."
    rm -rf "$SCRIPT_DIR/web-build"
    log "Clean complete."
    ;;
  *)
    err "Unknown command: $CMD (run './desktop.sh --help' for usage)"
    ;;
esac
