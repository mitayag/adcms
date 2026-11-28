#!/usr/bin/env bash
# Verify container persistence without deleting volumes. Test-only synthetic data.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PROJECT="${COMPOSE_PROJECT:-adcms-stage1b-test}"
ENV_FILE="${ADCMS_ENV_FILE:-/tmp/adcms-stage1b.env}"
API_URL="${API_BASE_URL:-http://127.0.0.1:4100}"
compose() { docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.test.yaml "$@"; }
wait_for() {
  local url="$1" expected="$2" label="$3" i
  for i in $(seq 1 60); do
    [[ "$(curl -s -o /dev/null -w '%{http_code}' "$url")" == "$expected" ]] && { echo "${label}: ${expected}"; return 0; }
    sleep 1
  done
  echo "${label}: not ${expected}" >&2; return 1
}

echo "== PostgreSQL marker =="
compose exec -T postgres psql -U "$(grep '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2)" -d "$(grep '^POSTGRES_DB=' "$ENV_FILE" | cut -d= -f2)" -v ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE IF NOT EXISTS stage1b_persistence_marker (id integer PRIMARY KEY, note text NOT NULL);
INSERT INTO stage1b_persistence_marker (id, note) VALUES (1, 'persistence-ok')
ON CONFLICT (id) DO UPDATE SET note = EXCLUDED.note;
SQL
compose restart postgres >/dev/null
for i in $(seq 1 60); do compose exec -T postgres pg_isready -U "$(grep '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2)" >/dev/null 2>&1 && break; sleep 1; done
VALUE="$(compose exec -T postgres psql -U "$(grep '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2)" -d "$(grep '^POSTGRES_DB=' "$ENV_FILE" | cut -d= -f2)" -tAc "SELECT note FROM stage1b_persistence_marker WHERE id=1")"
[[ "$VALUE" == "persistence-ok" ]] || { echo "Postgres marker missing" >&2; exit 1; }
echo "PostgreSQL marker survived container restart"
compose exec -T postgres psql -U "$(grep '^POSTGRES_USER=' "$ENV_FILE" | cut -d= -f2)" -d "$(grep '^POSTGRES_DB=' "$ENV_FILE" | cut -d= -f2)" -c "DROP TABLE stage1b_persistence_marker" >/dev/null
wait_for "$API_URL/api/v1/health/ready" 200 "API readiness after Postgres restart"

echo "== Redis marker =="
compose exec -T redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli set stage1b:marker persistence-ok' >/dev/null
compose restart redis >/dev/null
for i in $(seq 1 60); do compose exec -T redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli ping' 2>/dev/null | grep -q PONG && break; sleep 1; done
RVALUE="$(compose exec -T redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli get stage1b:marker' | tr -d '\r')"
[[ "$RVALUE" == "persistence-ok" ]] || { echo "Redis marker missing" >&2; exit 1; }
echo "Redis marker survived container restart"
compose exec -T redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli del stage1b:marker' >/dev/null
wait_for "$API_URL/api/v1/health/ready" 200 "API readiness after Redis restart"

echo "Persistence test PASS"
