#!/usr/bin/env bash
# Full isolated Docker test. Uses only the dedicated test project/volumes.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PROJECT="${COMPOSE_PROJECT:-adcms-stage1b-test}"
TAG="${ADCMS_IMAGE_TAG:-0.1.0-stage1b}"
PREFIX="${ADCMS_IMAGE_PREFIX:-adcms}"
TEMP_ENV=0
if [[ -n "${ADCMS_ENV_FILE:-}" ]]; then
  ENV_FILE="$ADCMS_ENV_FILE"
else
  ENV_FILE="$(mktemp "${TMPDIR:-/tmp}/adcms-stage1b-env.XXXXXX")"
  chmod 600 "$ENV_FILE"
  TEMP_ENV=1
  cat > "$ENV_FILE" <<ENV
POSTGRES_USER=adcms_test
POSTGRES_PASSWORD=$(openssl rand -hex 16)
POSTGRES_DB=adcms_test
REDIS_PASSWORD=$(openssl rand -hex 16)
APP_DB_USER=adcms_app_test
APP_DB_PASSWORD=$(openssl rand -hex 16)
MIGRATION_DB_USER=adcms_migrator_test
MIGRATION_DB_PASSWORD=$(openssl rand -hex 16)
AUTH_ENCRYPTION_KEY=$(openssl rand -base64 32)
ADCMS_IMAGE_PREFIX=${PREFIX}
ADCMS_IMAGE_TAG=${TAG}
APP_VERSION=${TAG}
APP_TIMEZONE=Asia/Manila
LOG_LEVEL=info
TEST_WEB_PORT=${TEST_WEB_PORT:-3100}
TEST_API_PORT=${TEST_API_PORT:-4100}
TEST_WORKER_HEALTH_PORT=${TEST_WORKER_HEALTH_PORT:-4110}
ENV
fi
export ADCMS_ENV_FILE="$ENV_FILE"
export COMPOSE_PROJECT="$PROJECT"

compose() { docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.test.yaml "$@"; }
cleanup() {
  local status=$?
  if [[ "${KEEP_STACK:-0}" != "1" ]]; then
    echo "Cleaning up isolated test project ${PROJECT} and its volumes"
    compose down --volumes --remove-orphans >/dev/null 2>&1 || true
  else
    echo "KEEP_STACK=1: leaving ${PROJECT} running"
  fi
  if [[ "$TEMP_ENV" == "1" && "${KEEP_ENV:-0}" != "1" ]]; then rm -f "$ENV_FILE"; fi
  exit "$status"
}
trap cleanup EXIT

export ADCMS_IMAGE_PREFIX="$PREFIX"
export ADCMS_IMAGE_TAG="$TAG"
echo "== Build images =="
scripts/docker-build.sh

echo "== Start isolated test stack =="
compose up -d

echo "== Wait for services =="
for i in $(seq 1 120); do
  if curl -fsS "http://127.0.0.1:${TEST_WEB_PORT:-3100}/api/health" >/dev/null 2>&1 \
     && curl -fsS "http://127.0.0.1:${TEST_API_PORT:-4100}/api/v1/health" >/dev/null 2>&1 \
     && curl -fsS "http://127.0.0.1:${TEST_WORKER_HEALTH_PORT:-4110}/health" >/dev/null 2>&1; then
    break
  fi
  sleep 1
  if [[ "$i" == "120" ]]; then echo "services did not become ready" >&2; compose ps; exit 1; fi
done

echo "== Smoke =="
scripts/docker-smoke-test.sh

echo "== Outage/recovery =="
scripts/docker-outage-test.sh

echo "== Persistence =="
scripts/docker-persistence-test.sh

echo "== Browser E2E against containers =="
E2E_EXTERNAL=1 \
E2E_BASE_URL="http://127.0.0.1:${TEST_WEB_PORT:-3100}" \
API_BASE_URL="http://127.0.0.1:${TEST_API_PORT:-4100}" \
E2E_WEB_ORIGIN="http://127.0.0.1:${TEST_WEB_PORT:-3100}" \
E2E_EXPECT_READY=1 \
E2E_AUTH_COOKIE=stage2b-test \
pnpm exec playwright test

echo "== Graceful shutdown =="
compose stop web api worker >/dev/null
for svc in web api worker; do
  cid="$(compose ps -aq "$svc")"
  exit_code="$(docker inspect --format '{{.State.ExitCode}}' "$cid")"
  echo "${svc} exit code: ${exit_code}"
  [[ "$exit_code" == "0" ]] || { echo "${svc} did not exit cleanly" >&2; exit 1; }
done

echo "Docker test suite PASS"
