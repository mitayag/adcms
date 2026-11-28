#!/usr/bin/env bash
# Start the Docker development environment. Requires .env.development (never committed).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ADCMS_ENV_FILE:-.env.development}"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE. Copy .env.development.example and set development-only values." >&2
  exit 1
fi
docker compose --env-file "$ENV_FILE" -f compose.yaml -f compose.development.yaml up -d --build
docker compose --env-file "$ENV_FILE" -f compose.yaml -f compose.development.yaml ps
