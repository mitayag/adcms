#!/usr/bin/env bash
# Check web, API liveness/readiness and worker health endpoints.
set -euo pipefail
WEB_URL="${WEB_URL:-http://127.0.0.1:3100}"
API_URL="${API_URL:-http://127.0.0.1:4100}"
WORKER_URL="${WORKER_URL:-http://127.0.0.1:4110}"

check() {
  local name="$1" url="$2" expected="$3"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "$url")"
  echo "${name}: HTTP ${code} (${url})"
  if [[ "$code" != "$expected" ]]; then
    echo "  expected ${expected}" >&2
    return 1
  fi
}

check "web liveness" "$WEB_URL/api/health" 200
check "api liveness" "$API_URL/api/v1/health" 200
check "api readiness" "$API_URL/api/v1/health/ready" 200
check "worker liveness" "$WORKER_URL/health" 200
check "worker readiness (no jobs)" "$WORKER_URL/ready" 503
