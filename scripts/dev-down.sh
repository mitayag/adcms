#!/usr/bin/env bash
# Stop the development stack without deleting named volumes.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ADCMS_ENV_FILE:-.env.development}"
docker compose --env-file "$ENV_FILE" -f compose.yaml -f compose.development.yaml down --remove-orphans
