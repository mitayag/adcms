#!/usr/bin/env bash
# Verify API readiness degrades and recovers when dependencies stop/start.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PROJECT="${COMPOSE_PROJECT:-adcms-stage1b-test}"
ENV_FILE="${ADCMS_ENV_FILE:-/tmp/adcms-stage1b.env}"
API_URL="${API_BASE_URL:-http://127.0.0.1:4100}"

compose() { docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.test.yaml "$@"; }
code() { curl -s -o /dev/null -w '%{http_code}' "$1"; }
wait_for() {
  local url="$1" expected="$2" label="$3" i
  for i in $(seq 1 60); do
    [[ "$(code "$url")" == "$expected" ]] && { echo "${label}: ${expected}"; return 0; }
    sleep 1
  done
  echo "${label}: expected ${expected}, got $(code "$url")" >&2
  return 1
}

echo "== initial readiness =="
wait_for "$API_URL/api/v1/health/ready" 200 "ready with dependencies up"

echo "== PostgreSQL outage =="
compose stop postgres
wait_for "$API_URL/api/v1/health/ready" 503 "readiness degraded"
wait_for "$API_URL/api/v1/health" 200 "liveness remains up"
compose start postgres
wait_for "$API_URL/api/v1/health/ready" 200 "readiness recovered after Postgres restart"

echo "== Redis outage =="
compose stop redis
wait_for "$API_URL/api/v1/health/ready" 503 "readiness degraded"
wait_for "$API_URL/api/v1/health" 200 "liveness remains up"
compose start redis
wait_for "$API_URL/api/v1/health/ready" 200 "readiness recovered after Redis restart"

echo "Outage/recovery test PASS"
