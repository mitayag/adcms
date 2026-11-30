#!/usr/bin/env bash
# Secure local administrator bootstrap. Never prints the password.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ADCMS_ENV_FILE:-secrets/local-runtime.env}"
PROJECT="${ADCMS_PROJECT:-adcms-local}"
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE" >&2; exit 1; }
set -a; . "$ENV_FILE"; set +a
if [[ "${NODE_ENV:-development}" == "production" || "${APP_ENV:-development}" == "production" ]]; then
  echo "Refusing local bootstrap in a production environment." >&2
  exit 1
fi
EMAIL="${ADMIN_EMAIL:-}"
DISPLAY_NAME="${ADMIN_DISPLAY_NAME:-Synthetic Local Administrator}"
BRANCH_CODE="${ADMIN_BRANCH_CODE:-SYN-ANG}"
[[ -n "$EMAIL" ]] || { echo "Set ADMIN_EMAIL." >&2; exit 1; }
if [[ -z "${ADMIN_PASSWORD:-}" ]]; then
  printf 'Password (min 15 chars, input hidden): ' >&2
  IFS= read -rs ADMIN_PASSWORD
  printf '\n' >&2
fi
[[ ${#ADMIN_PASSWORD} -ge 15 && ${#ADMIN_PASSWORD} -le 128 ]] || { echo "Password length must be 15-128 characters." >&2; exit 1; }
HASH="$(printf '%s' "$ADMIN_PASSWORD" | pnpm --filter @adcms/api exec node scripts/hash-password.mjs)"
unset ADMIN_PASSWORD
[[ -n "$HASH" ]] || { echo "Password hashing failed." >&2; exit 1; }
docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.production.yaml \
  exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres \
  psql -U "$MIGRATION_DB_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
  -v email="$EMAIL" -v display="$DISPLAY_NAME" -v branch="$BRANCH_CODE" -v hash="$HASH" <<'SQL'
SET app.email = :'email';
SET app.display = :'display';
SET app.branch = :'branch';
SET app.hash = :'hash';
DO $$
DECLARE
  v_email text := lower(btrim(current_setting('app.email')));
  v_display text := current_setting('app.display');
  v_branch_code text := current_setting('app.branch');
  v_hash text := current_setting('app.hash');
  v_role uuid;
  v_branch uuid;
  v_user uuid;
BEGIN
  SELECT id INTO v_role FROM roles WHERE key = 'SUPER_ADMIN';
  IF v_role IS NULL THEN
    RAISE EXCEPTION 'SUPER_ADMIN role is missing; apply Stage 2B seed first';
  END IF;
  SELECT id INTO v_branch FROM branches WHERE code = v_branch_code AND is_active = true;
  IF v_branch IS NULL THEN
    RAISE EXCEPTION 'Active branch % was not found', v_branch_code;
  END IF;
  IF EXISTS (SELECT 1 FROM users WHERE email = v_email) THEN
    RAISE NOTICE 'Administrator already exists; no credentials or assignments were changed';
    RETURN;
  END IF;
  INSERT INTO users (id, email, password_hash, display_name, is_active, password_changed_at)
  VALUES (gen_random_uuid(), v_email, v_hash, v_display, true, now())
  RETURNING id INTO v_user;
  INSERT INTO user_roles (user_id, role_id) VALUES (v_user, v_role);
  INSERT INTO user_branches (user_id, branch_id, is_primary) VALUES (v_user, v_branch, true);
  RAISE NOTICE 'Administrator created: %', v_email;
END $$;
SQL
echo "Bootstrap complete for $EMAIL. Enable MFA at /account/mfa after first login."
