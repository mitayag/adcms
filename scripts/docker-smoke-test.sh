#!/usr/bin/env bash
# Smoke-test the isolated Docker test stack. Requires COMPOSE_PROJECT + ENV_FILE.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PROJECT="${COMPOSE_PROJECT:-adcms-stage1b-test}"
ENV_FILE="${ADCMS_ENV_FILE:-/tmp/adcms-stage1b.env}"
WEB_PORT="${TEST_WEB_PORT:-3100}"
API_PORT="${TEST_API_PORT:-4100}"
WORKER_PORT="${TEST_WORKER_HEALTH_PORT:-4110}"
sha256() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'; else shasum -a 256 "$1" | awk '{print $1}'; fi; }

BASE="http://127.0.0.1:${WEB_PORT}"
APIBASE="http://127.0.0.1:${API_PORT}"

compose() {
  docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.test.yaml "$@"
}

check_code() {
  local name="$1" url="$2" expected="$3"
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "$url")"
  echo "${name}: HTTP ${code} (${url})"
  [[ "$code" == "$expected" ]] || { echo "expected ${expected}" >&2; exit 1; }
}

echo "== HTTP =="
check_code "web landing" "$BASE/" 200
check_code "web health" "$BASE/api/health" 200
check_code "api liveness" "$APIBASE/api/v1/health" 200
check_code "api readiness" "$APIBASE/api/v1/health/ready" 200
check_code "worker liveness" "http://127.0.0.1:${WORKER_PORT}/health" 200
check_code "worker readiness (no jobs)" "http://127.0.0.1:${WORKER_PORT}/ready" 503

echo "== Branding =="
curl -fsS "$BASE/branding/clinic-logo.png" -o /tmp/adcms-docker-logo.png
EXPECTED="296359130670ca45abd9cb6d236037a8f87a9e3caeb4fb545e1a89373ba6dac0"
ACTUAL="$(sha256 /tmp/adcms-docker-logo.png)"
echo "logo sha256: ${ACTUAL}"
[[ "$ACTUAL" == "$EXPECTED" ]] || { echo "logo checksum mismatch" >&2; exit 1; }

echo "== Security headers =="
curl -sI "$BASE/" | grep -qi 'x-content-type-options: nosniff'
curl -sI "$BASE/" | grep -qi 'x-frame-options: DENY'
if curl -sI "$APIBASE/api/v1/health" | grep -qi 'x-powered-by'; then
  echo "API leaked X-Powered-By" >&2; exit 1
fi
echo "headers ok"

echo "== Non-root =="
for svc in web api worker; do
  uid="$(compose exec -T "$svc" id -u | tr -d '\r')"
  echo "${svc} uid=${uid}"
  [[ "$uid" == "1001" ]] || { echo "${svc} is not uid 1001" >&2; exit 1; }
done

echo "== Network isolation / published ports =="
for svc in postgres redis; do
  cid="$(compose ps -q "$svc")"
  bindings="$(docker inspect --format '{{json .HostConfig.PortBindings}}' "$cid")"
  echo "${svc} published bindings: ${bindings}"
  [[ "$bindings" == "{}" || "$bindings" == "null" ]] || { echo "${svc} publishes a port" >&2; exit 1; }
  nets="$(docker inspect --format '{{range $k,$v := .NetworkSettings.Networks}}{{$k}} {{end}}' "$cid")"
  echo "${svc} networks: ${nets}"
  [[ "$nets" == *"internal"* ]] || { echo "${svc} not on internal network" >&2; exit 1; }
  [[ "$nets" != *"edge"* ]] || { echo "${svc} attached to edge network" >&2; exit 1; }
done

echo "== Image metadata =="
for svc in web api worker; do
  image="$(compose config --format json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);process.stdout.write(j.services['$svc'].image)})")"
  echo "--- ${svc}: ${image}"
  docker image inspect "$image" --format 'labels={{json .Config.Labels}} arch={{.Architecture}} os={{.Os}}'
done

echo "== OpenAPI =="
curl -fsS "$APIBASE/api/v1/docs-json" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s); if(!String(j.openapi).startsWith('3.')) process.exit(1); console.log('openapi',j.openapi)})"

echo "Docker smoke test PASS"
