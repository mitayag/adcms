#!/usr/bin/env bash
# Repeatable synthetic development fixture. Refuses production.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ADCMS_ENV_FILE:-secrets/local-runtime.env}"
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE" >&2; exit 1; }
set -a; . "$ENV_FILE"; set +a
if [[ "${NODE_ENV:-development}" == "production" || "${APP_ENV:-development}" == "production" ]]; then
  echo "Refusing to seed synthetic fixtures with NODE_ENV/APP_ENV=production." >&2
  exit 1
fi
case "${POSTGRES_DB:-}" in
  adcms_local|*_test|adcms_test*) ;;
  *) echo "Refusing to seed unexpected database '${POSTGRES_DB:-}'. Use adcms_local or a test database." >&2; exit 1;;
esac
PROJECT="${ADCMS_PROJECT:-adcms-local}"
docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.production.yaml \
  exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres \
  psql -U "$MIGRATION_DB_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed.sql
docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.production.yaml \
  exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres \
  psql -U "$MIGRATION_DB_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed-stage2b.sql
docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.production.yaml \
  exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$POSTGRES_DB" -c \
  "SELECT 'branches' AS entity, count(*) FROM branches UNION ALL SELECT 'users', count(*) FROM users UNION ALL SELECT 'patients', count(*) FROM patients UNION ALL SELECT 'appointments', count(*) FROM appointments UNION ALL SELECT 'invoices', count(*) FROM invoices UNION ALL SELECT 'payments', count(*) FROM payments UNION ALL SELECT 'hmo_claims', count(*) FROM hmo_claims;"
