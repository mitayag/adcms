#!/usr/bin/env bash
# Stage 2A database integration tests. Uses an isolated test database only.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ADCMS_ENV_FILE:-secrets/local-runtime.env}"
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE" >&2; exit 1; }
set -a; . "$ENV_FILE"; set +a
PROJECT="${ADCMS_PROJECT:-adcms-local}"
TEST_DB="${ADCMS_TEST_DB:-adcms_stage2a_test}"
SHADOW_DB="${TEST_DB}_shadow"
RESTORE_DB="${TEST_DB}_restore"
case "$TEST_DB" in
  *test*) ;;
  *) echo "Refusing to run: test database name must contain 'test'." >&2; exit 1;;
esac
COMPOSE=(docker compose -p "$PROJECT" --env-file "$ENV_FILE" -f compose.yaml -f compose.production.yaml)
PASS=0; FAIL=0
pass() { PASS=$((PASS+1)); echo "PASS  $1"; }
fail() { FAIL=$((FAIL+1)); echo "FAIL  $1"; }
admin_psql() { "${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 "$@"; }
test_admin() { "${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 "$@"; }
test_migrator() { "${COMPOSE[@]}" exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 "$@"; }
test_app() { "${COMPOSE[@]}" exec -T -e PGPASSWORD="$APP_DB_PASSWORD" postgres psql -U "$APP_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 "$@"; }
migrate_env() { echo "postgresql://${MIGRATION_DB_USER}:${MIGRATION_DB_PASSWORD}@postgres:5432/${TEST_DB}"; }
shadow_env() { echo "postgresql://${MIGRATION_DB_USER}:${MIGRATION_DB_PASSWORD}@postgres:5432/${SHADOW_DB}"; }
run_migrate() { "${COMPOSE[@]}" --profile tools run --rm -e DATABASE_URL="$(migrate_env)" -e SHADOW_DATABASE_URL="${SHADOW_DATABASE_URL:-}" -e APP_DB_USER="$APP_DB_USER" migrate "$@"; }

expect_ok() {
  local label="$1"; shift
  if "$@" >/tmp/stage2a-db-test.out 2>&1; then pass "$label"; else fail "$label"; tail -5 /tmp/stage2a-db-test.out; fi
}
expect_fail() {
  local label="$1"; shift
  if "$@" >/tmp/stage2a-db-test.out 2>&1; then fail "$label (unexpected success)"; else pass "$label"; fi
}
sql_ok() { local label="$1" sql="$2"; expect_ok "$label" test_migrator -c "$sql"; }
sql_fail() { local label="$1" sql="$2"; expect_fail "$label" test_migrator -c "$sql"; }
app_ok() { local label="$1" sql="$2"; expect_ok "$label" test_app -c "$sql"; }
app_fail() { local label="$1" sql="$2"; expect_fail "$label" test_app -c "$sql"; }

cleanup() {
  if [[ "${KEEP_TEST_DB:-0}" != "1" ]]; then
    "${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d postgres -c \
      "DROP DATABASE IF EXISTS \"$TEST_DB\" WITH (FORCE);" -c \
      "DROP DATABASE IF EXISTS \"$SHADOW_DB\" WITH (FORCE);" -c \
      "DROP DATABASE IF EXISTS \"$RESTORE_DB\" WITH (FORCE);" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

echo "=== Stage 2A database test database: $TEST_DB ==="
"${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 -c \
  "DROP DATABASE IF EXISTS \"$TEST_DB\" WITH (FORCE);" -c \
  "CREATE DATABASE \"$TEST_DB\" OWNER \"$MIGRATION_DB_USER\";" >/dev/null
"${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 -c \
  "DROP DATABASE IF EXISTS \"$SHADOW_DB\" WITH (FORCE);" -c \
  "CREATE DATABASE \"$SHADOW_DB\" OWNER \"$MIGRATION_DB_USER\";" >/dev/null
"${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$SHADOW_DB" -v ON_ERROR_STOP=1 <<SQL >/dev/null
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS btree_gist SCHEMA extensions;
ALTER DATABASE "$SHADOW_DB" SET search_path TO public, extensions;
ALTER SCHEMA public OWNER TO "$MIGRATION_DB_USER";
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO "$APP_DB_USER";
GRANT USAGE ON SCHEMA extensions TO "$MIGRATION_DB_USER";
SQL

"${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 <<SQL >/dev/null
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER SCHEMA public OWNER TO "$MIGRATION_DB_USER";
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO "$APP_DB_USER";
GRANT CONNECT ON DATABASE "$TEST_DB" TO "$APP_DB_USER", "$MIGRATION_DB_USER";
ALTER DEFAULT PRIVILEGES FOR ROLE "$MIGRATION_DB_USER" IN SCHEMA public
  GRANT SELECT, INSERT ON TABLES TO "$APP_DB_USER";
ALTER DEFAULT PRIVILEGES FOR ROLE "$MIGRATION_DB_USER" IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO "$APP_DB_USER";
SQL

echo "=== Fresh migration initialization ==="
expect_ok "fresh migrate deploy" run_migrate
run_migrate >/tmp/stage2a-migrate-repeat.out 2>&1
if grep -q "No pending migrations" /tmp/stage2a-migrate-repeat.out; then pass "repeated migrate deploy (no pending)"; else fail "repeated migrate deploy (pending migrations)"; tail -5 /tmp/stage2a-migrate-repeat.out; fi


TABLES=$(test_migrator -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name NOT LIKE '_prisma%';")
ENUMS=$(test_migrator -tAc "SELECT count(*) FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE t.typtype='e' AND n.nspname='public';")
MIGRATIONS=$(test_migrator -tAc "SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NOT NULL;")
[[ "$TABLES" == "41" ]] && pass "41 application tables present" || fail "table count expected 41, got $TABLES"
[[ "$ENUMS" == "11" ]] && pass "11 enums present" || fail "enum count expected 11, got $ENUMS"
[[ "$MIGRATIONS" == "7" ]] && pass "7 migrations applied" || fail "migration count expected 7, got $MIGRATIONS"

echo "=== Migration status and schema drift ==="
run_migrate migrate status >/tmp/stage2a-migrate-status.out 2>&1
if grep -q "Database schema is up to date" /tmp/stage2a-migrate-status.out; then pass "migrate status"; else fail "migrate status"; tail -5 /tmp/stage2a-migrate-status.out; fi
SHADOW_DATABASE_URL="$(shadow_env)"
set +e
run_migrate migrate diff --from-migrations prisma/migrations --to-config-datasource --exit-code >/tmp/stage2a-drift.out 2>&1
DRIFT=$?
set -e
if [[ "$DRIFT" -eq 0 ]]; then pass "schema drift detection"; else fail "schema drift detection (exit $DRIFT)"; tail -10 /tmp/stage2a-drift.out; fi

echo "=== Synthetic fixture repeatability ==="
"${COMPOSE[@]}" exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed.sql >/tmp/stage2a-seed1.out 2>&1 && "${COMPOSE[@]}" exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed-stage2b.sql >>/tmp/stage2a-seed1.out 2>&1 && pass "seed first run" || fail "seed first run"
BEFORE=$(test_migrator -tAc "SELECT (SELECT count(*) FROM patients) || ':' || (SELECT count(*) FROM appointments) || ':' || (SELECT count(*) FROM payments);")
"${COMPOSE[@]}" exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed.sql >/tmp/stage2a-seed2.out 2>&1 && "${COMPOSE[@]}" exec -T -e PGPASSWORD="$MIGRATION_DB_PASSWORD" postgres psql -U "$MIGRATION_DB_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 < packages/database/prisma/seed-stage2b.sql >>/tmp/stage2a-seed2.out 2>&1 && pass "seed repeated run" || fail "seed repeated run"
AFTER=$(test_migrator -tAc "SELECT (SELECT count(*) FROM patients) || ':' || (SELECT count(*) FROM appointments) || ':' || (SELECT count(*) FROM payments);")
[[ "$BEFORE" == "$AFTER" ]] && pass "fixture repeatability (counts stable $BEFORE)" || fail "fixture counts changed: $BEFORE -> $AFTER"

echo "=== Integrity constraints ==="
sql_fail "primary key duplicate rejected" "INSERT INTO branches (id, code, name) VALUES ('11111111-1111-4111-8111-111111111111','DUP-PK','Duplicate PK');"
sql_fail "unique patient number rejected" "INSERT INTO patients (id, patient_no, first_name, last_name, created_branch_id) VALUES ('f9000000-0000-4000-8000-000000000001','P-SYN-001','Duplicate','Patient','11111111-1111-4111-8111-111111111111');"
sql_fail "required patient first_name rejected" "INSERT INTO patients (id, patient_no, last_name, created_branch_id) VALUES ('f9000000-0000-4000-8000-000000000002','P-SYN-099','MissingFirst','11111111-1111-4111-8111-111111111111');"
sql_fail "foreign key invalid patient rejected" "INSERT INTO appointments (id, appointment_no, patient_id, branch_id, dentist_id, service_id, start_at, end_at, status, created_by) VALUES ('a9000000-0000-4000-8000-000000000001','APT-FK-TEST','99999999-9999-4999-8999-999999999999','11111111-1111-4111-8111-111111111111','c0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','2026-12-02 09:00+08','2026-12-02 10:00+08','CONFIRMED','b0000000-0000-4000-8000-000000000004');"
sql_fail "cross-branch dentist assignment rejected" "INSERT INTO dentists (id, dentist_no, first_name, last_name) VALUES ('c9000000-0000-4000-8000-000000000001','DEN-TEST','Unauthorized','Dentist'); INSERT INTO appointments (id, appointment_no, patient_id, branch_id, dentist_id, service_id, start_at, end_at, status, created_by) VALUES ('a9000000-0000-4000-8000-000000000002','APT-XBRANCH','f0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','c9000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','2026-12-02 10:00+08','2026-12-02 11:00+08','CONFIRMED','b0000000-0000-4000-8000-000000000004');"
sql_fail "invoice branch/appointment mismatch rejected" "INSERT INTO invoices (id, invoice_no, patient_id, branch_id, source_appointment_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('a9000000-0000-4000-8000-000000000003','INV-BRANCH','f0000000-0000-4000-8000-000000000001','22222222-2222-4222-8222-222222222222','a2000000-0000-4000-8000-000000000001','DRAFT',100,100,0,100,'b0000000-0000-4000-8000-000000000004');"
sql_fail "reservation fee branch mismatch rejected" "INSERT INTO reservation_fees (id, appointment_id, branch_id, amount, recorded_by) VALUES ('a9000000-0000-4000-8000-000000000004','a2000000-0000-4000-8000-000000000001','22222222-2222-4222-8222-222222222222',100,'b0000000-0000-4000-8000-000000000004');"
sql_fail "HMO claim branch mismatch rejected" "INSERT INTO hmo_claims (id, claim_no, invoice_id, membership_id, branch_id, claimed_amount) VALUES ('a9000000-0000-4000-8000-000000000005','CLM-BRANCH','a3000000-0000-4000-8000-000000000001','a5100000-0000-4000-8000-000000000001','22222222-2222-4222-8222-222222222222',100);"
sql_fail "overlapping dentist appointment rejected" "INSERT INTO appointments (id, appointment_no, patient_id, branch_id, dentist_id, service_id, start_at, end_at, status, created_by) VALUES ('a9000000-0000-4000-8000-000000000006','APT-OVERLAP','f0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','c0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','2026-11-30 09:30+08','2026-11-30 10:30+08','CONFIRMED','b0000000-0000-4000-8000-000000000004');"
sql_fail "negative payment rejected" "INSERT INTO payments (id, payment_no, branch_id, patient_id, method, amount, received_by, idempotency_key) VALUES ('a9000000-0000-4000-8000-000000000007','PAY-NEG','11111111-1111-4111-8111-111111111111','f0000000-0000-4000-8000-000000000001','CASH',-1,'b0000000-0000-4000-8000-000000000004','test-negative');"
sql_fail "invoice balance equation rejected" "INSERT INTO invoices (id, invoice_no, patient_id, branch_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('a9000000-0000-4000-8000-000000000008','INV-BADBAL','f0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','DRAFT',100,100,0,50,'b0000000-0000-4000-8000-000000000004');"
sql_fail "invoice line total equation rejected" "INSERT INTO invoice_items (id, invoice_id, service_id, service_code_snapshot, description_snapshot, unit_price, quantity, discount_amount, line_total) VALUES ('a9000000-0000-4000-8000-000000000009','a3000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','SRV-CONSULT','Bad line',100,1,0,50);"
sql_fail "refund with two sources rejected" "INSERT INTO refunds (id, refund_no, branch_id, payment_id, invoice_id, amount, reason, requested_by, idempotency_key) VALUES ('a9000000-0000-4000-8000-00000000000a','RF-TWO','11111111-1111-4111-8111-111111111111','a4000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001',10,'Bad refund','b0000000-0000-4000-8000-000000000004','test-refund-two');"

echo "=== Decimal precision, timezone and transaction isolation ==="
sql_ok "insert 0.01 payment" "INSERT INTO payments (id, payment_no, branch_id, patient_id, method, amount, received_by, idempotency_key) VALUES ('a9000000-0000-4000-8000-00000000000b','PAY-DECIMAL','11111111-1111-4111-8111-111111111111','f0000000-0000-4000-8000-000000000001','CASH',0.01,'b0000000-0000-4000-8000-000000000004','test-decimal');"
DECIMAL=$(test_migrator -tAc "SELECT amount::text FROM payments WHERE id='a9000000-0000-4000-8000-00000000000b';")
[[ "$DECIMAL" == "0.01" ]] && pass "financial decimal 0.01 preserved" || fail "decimal value was '$DECIMAL'"
TZ=$(test_migrator -tAc "SHOW timezone;")
[[ "$TZ" == "UTC" ]] && pass "database timezone is UTC" || fail "database timezone was '$TZ'"
BEFORE_BRANCHES=$(test_migrator -tAc "SELECT count(*) FROM branches;")
sql_ok "transaction insert then rollback" "BEGIN; INSERT INTO branches (id, code, name) VALUES ('99999999-9999-4999-8999-999999999999','ROLLBACK','Rollback'); ROLLBACK;"
AFTER_BRANCHES=$(test_migrator -tAc "SELECT count(*) FROM branches;")
[[ "$BEFORE_BRANCHES" == "$AFTER_BRANCHES" ]] && pass "transaction rollback leaves no row" || fail "rollback count changed"

echo "=== Deletion, archival and runtime privileges ==="
app_fail "runtime cannot delete payments" "DELETE FROM payments WHERE id='a4000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update audit logs" "UPDATE audit_logs SET severity='WARN' WHERE id='a6000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update payments" "UPDATE payments SET amount=1 WHERE id='a4000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot create tables" "CREATE TABLE app_probe (id int);"
app_fail "runtime cannot drop tables" "DROP TABLE patients;"
app_ok "runtime can read patients" "SELECT count(*) FROM patients;"
app_ok "runtime can insert audit log" "INSERT INTO audit_logs (id, actor_type, action, entity_type, severity) VALUES ('a9000000-0000-4000-8000-00000000000c','USER','stage2a.test','Test','INFO');"
app_ok "runtime can archive patient" "UPDATE patients SET is_archived=true, archived_at=now() WHERE id='f0000000-0000-4000-8000-000000000003';"
sql_ok "restore archived patient" "UPDATE patients SET is_archived=false, archived_at=NULL WHERE id='f0000000-0000-4000-8000-000000000003';"
sql_ok "migration role can create/drop table" "CREATE TABLE migrator_probe (id int); DROP TABLE migrator_probe;"
app_fail "runtime cannot create role" "CREATE ROLE app_probe_role;"
app_fail "runtime cannot set role" "SET ROLE adcms_migrator;"
APP_UPDATE_PAYMENTS=$(test_migrator -tAc "SELECT has_table_privilege('$APP_DB_USER','payments','UPDATE');")
[[ "$APP_UPDATE_PAYMENTS" == "f" ]] && pass "runtime role lacks payment UPDATE privilege" || fail "runtime role has payment UPDATE privilege"

echo "=== Runtime connectivity / migration role ==="
app_ok "runtime SELECT 1" "SELECT 1;"
MIGRATOR_ATTRS=$(test_migrator -tAc "SELECT rolsuper::text || ':' || rolcreatedb::text || ':' || rolcreaterole::text || ':' || rolreplication::text || ':' || rolbypassrls::text FROM pg_roles WHERE rolname='$MIGRATION_DB_USER';")
[[ "$MIGRATOR_ATTRS" == "false:false:false:false:false" ]] && pass "migration role has no dangerous attributes" || fail "migration role attributes: $MIGRATOR_ATTRS"
APP_ATTRS=$(test_migrator -tAc "SELECT rolsuper::text || ':' || rolcreatedb::text || ':' || rolcreaterole::text || ':' || rolreplication::text || ':' || rolbypassrls::text FROM pg_roles WHERE rolname='$APP_DB_USER';")
[[ "$APP_ATTRS" == "false:false:false:false:false" ]] && pass "runtime role has no dangerous attributes" || fail "runtime role attributes: $APP_ATTRS"

echo "=== Acceptance remediation integrity guards ==="
sql_fail "branch code case duplicate rejected" "INSERT INTO branches (id, code, name) VALUES ('99999999-9999-4999-8999-999999999901','syn-ang','duplicate lower code');"
sql_fail "blank branch code rejected" "INSERT INTO branches (id, code, name) VALUES ('99999999-9999-4999-8999-999999999902','   ','blank code');"
sql_fail "email case duplicate rejected" "INSERT INTO users (id, email, password_hash, display_name) SELECT '99999999-9999-4999-8999-999999999903', upper(email), password_hash, 'duplicate email' FROM users LIMIT 1;"
sql_fail "invalid patient sex rejected" "INSERT INTO patients (id, patient_no, first_name, last_name, sex, created_branch_id) VALUES ('99999999-9999-4999-8999-999999999904','P-GUARD-1','Guard','Sex','X','11111111-1111-4111-8111-111111111111');"
sql_fail "future birth date rejected" "INSERT INTO patients (id, patient_no, first_name, last_name, birth_date, created_branch_id) VALUES ('99999999-9999-4999-8999-999999999915','P-GUARD-2','Future','Birth','2999-01-01','11111111-1111-4111-8111-111111111111');"
sql_fail "zero document size rejected" "INSERT INTO patient_documents (id, patient_id, branch_id, uploaded_by, storage_key, file_name, mime_type, size_bytes, sha256) VALUES ('99999999-9999-4999-8999-999999999905','f0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','b0000000-0000-4000-8000-000000000004','guard/doc','x.pdf','application/pdf',0,'abc');"
sql_fail "HMO membership date order rejected" "INSERT INTO patient_hmo_memberships (id, patient_id, hmo_provider_id, member_no, valid_from, valid_to) VALUES ('99999999-9999-4999-8999-999999999906','f0000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001','GUARD-DATE','2026-12-31','2026-01-01');"
sql_fail "HMO authorization date order rejected" "INSERT INTO hmo_authorizations (id, membership_id, loa_no, valid_from, valid_to) VALUES ('99999999-9999-4999-8999-999999999907','a5100000-0000-4000-8000-000000000001','GUARD-LOA','2026-12-31','2026-01-01');"
sql_fail "schedule history previous order rejected" "INSERT INTO appointment_schedule_history (id, appointment_id, previous_dentist_id, previous_branch_id, previous_start_at, previous_end_at, new_dentist_id, new_branch_id, new_start_at, new_end_at, changed_by) VALUES ('99999999-9999-4999-8999-999999999908','a2000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','2026-11-30 10:00+08','2026-11-30 09:00+08','c0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','2026-11-30 11:00+08','2026-11-30 12:00+08','b0000000-0000-4000-8000-000000000004');"
sql_fail "posted refund without approver rejected" "INSERT INTO refunds (id, refund_no, branch_id, payment_id, amount, reason, status, requested_by, idempotency_key) SELECT '99999999-9999-4999-8999-999999999909','RF-GUARD-NOAPP',p.branch_id,p.id,1,'guard','POSTED',p.received_by,'guard-noapp' FROM payments p LIMIT 1;"
app_fail "runtime cannot update appointment status history" "UPDATE appointment_status_history SET reason=reason WHERE id='a2100000-0000-4000-8000-000000000001';"
app_fail "runtime cannot delete appointment status history" "DELETE FROM appointment_status_history WHERE id='a2100000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update schedule history" "UPDATE appointment_schedule_history SET reason=reason WHERE id='a2200000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update payment allocations" "UPDATE payment_allocations SET amount=amount WHERE id='a4100000-0000-4000-8000-000000000001';"
app_fail "runtime cannot delete users" "DELETE FROM users WHERE id='b0000000-0000-4000-8000-000000000005';"
app_fail "runtime cannot delete roles" "DELETE FROM roles WHERE id='a0000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot delete permissions" "DELETE FROM permissions WHERE id='a1000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update invoice adjustments" "UPDATE invoice_adjustments SET amount=amount WHERE invoice_id='a3000000-0000-4000-8000-000000000001';"
app_fail "runtime cannot update issued invoice items" "UPDATE invoice_items SET line_total=line_total WHERE id='a3100000-0000-4000-8000-000000000001';"
app_fail "payment allocation cannot cross patients" "BEGIN; INSERT INTO invoices (id, invoice_no, patient_id, branch_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('99999999-9999-4999-8999-999999999940','INV-GUARD-XPATIENT','f0000000-0000-4000-8000-000000000003','11111111-1111-4111-8111-111111111111','DRAFT',100,100,0,100,'b0000000-0000-4000-8000-000000000004'); INSERT INTO payment_allocations (id, payment_id, invoice_id, amount) SELECT '99999999-9999-4999-8999-999999999941',p.id,'99999999-9999-4999-8999-999999999940',1 FROM payments p LIMIT 1; ROLLBACK;"
app_fail "reservation fee application cannot cross patients" "BEGIN; INSERT INTO appointments (id, appointment_no, patient_id, branch_id, dentist_id, service_id, start_at, end_at, status, created_by) VALUES ('99999999-9999-4999-8999-999999999942','APT-GUARD-XPATIENT','f0000000-0000-4000-8000-000000000003','11111111-1111-4111-8111-111111111111','c0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','2026-12-20 09:00+08','2026-12-20 10:00+08','CONFIRMED','b0000000-0000-4000-8000-000000000004'); INSERT INTO reservation_fees (id, appointment_id, branch_id, amount, recorded_by) VALUES ('99999999-9999-4999-8999-999999999943','99999999-9999-4999-8999-999999999942','11111111-1111-4111-8111-111111111111',100,'b0000000-0000-4000-8000-000000000004'); INSERT INTO reservation_fee_applications (id, reservation_fee_id, invoice_id, amount) VALUES ('99999999-9999-4999-8999-999999999944','99999999-9999-4999-8999-999999999943','a3000000-0000-4000-8000-000000000001',1); ROLLBACK;"
app_fail "HMO claim cannot cross patients" "BEGIN; INSERT INTO invoices (id, invoice_no, patient_id, branch_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('99999999-9999-4999-8999-999999999945','INV-GUARD-HMO-XPAT','f0000000-0000-4000-8000-000000000003','11111111-1111-4111-8111-111111111111','DRAFT',100,100,0,100,'b0000000-0000-4000-8000-000000000004'); INSERT INTO hmo_claims (id, claim_no, invoice_id, membership_id, authorization_id, branch_id, claimed_amount, covered_amount, patient_copay, status) VALUES ('99999999-9999-4999-8999-999999999946','CLM-GUARD-XPAT','99999999-9999-4999-8999-999999999945','a5100000-0000-4000-8000-000000000001','a5200000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111',100,100,0,'DRAFT'); ROLLBACK;"
app_fail "HMO claim authorization must match membership" "BEGIN; INSERT INTO hmo_providers (id, code, name) VALUES ('99999999-9999-4999-8999-999999999947','GUARD-HMO','Guard HMO'); INSERT INTO patient_hmo_memberships (id, patient_id, hmo_provider_id, member_no) VALUES ('99999999-9999-4999-8999-999999999948','f0000000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999947','GUARD-MEMBER'); INSERT INTO hmo_authorizations (id, membership_id, loa_no) VALUES ('99999999-9999-4999-8999-999999999949','99999999-9999-4999-8999-999999999948','GUARD-LOA'); INSERT INTO hmo_claims (id, claim_no, invoice_id, membership_id, authorization_id, branch_id, claimed_amount, covered_amount, patient_copay, status) VALUES ('99999999-9999-4999-8999-999999999950','CLM-GUARD-AUTH','a3000000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999948','a5200000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111',100,100,0,'DRAFT'); ROLLBACK;"
app_fail "HMO settlement allocation cannot cross providers" "BEGIN; INSERT INTO hmo_providers (id, code, name) VALUES ('99999999-9999-4999-8999-999999999951','GUARD-HMO-2','Guard HMO 2'); INSERT INTO patient_hmo_memberships (id, patient_id, hmo_provider_id, member_no) VALUES ('99999999-9999-4999-8999-999999999952','f0000000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999951','GUARD-MEMBER-2'); INSERT INTO hmo_claims (id, claim_no, invoice_id, membership_id, branch_id, claimed_amount, covered_amount, patient_copay, status) VALUES ('99999999-9999-4999-8999-999999999953','CLM-GUARD-PROVIDER','a3000000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999952','11111111-1111-4111-8111-111111111111',100,100,0,'DRAFT'); INSERT INTO hmo_settlement_allocations (id, settlement_id, claim_id, amount) VALUES ('99999999-9999-4999-8999-999999999954','a5400000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999953',1); ROLLBACK;"
app_fail "HMO settlement allocation cannot cross branches" "BEGIN; INSERT INTO invoices (id, invoice_no, patient_id, branch_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('99999999-9999-4999-8999-999999999916','INV-GUARD-HMO','f0000000-0000-4000-8000-000000000003','22222222-2222-4222-8222-222222222222','DRAFT',100,100,0,100,'b0000000-0000-4000-8000-000000000004'); INSERT INTO hmo_claims (id, claim_no, invoice_id, membership_id, authorization_id, branch_id, claimed_amount, covered_amount, patient_copay, status) VALUES ('99999999-9999-4999-8999-999999999917','CLM-GUARD-XBRANCH','99999999-9999-4999-8999-999999999916','a5100000-0000-4000-8000-000000000001','a5200000-0000-4000-8000-000000000001','22222222-2222-4222-8222-222222222222',100,100,0,'DRAFT'); INSERT INTO hmo_settlement_allocations (id, settlement_id, claim_id, amount) VALUES ('99999999-9999-4999-8999-999999999918','a5400000-0000-4000-8000-000000000001','99999999-9999-4999-8999-999999999917',1); ROLLBACK;"
app_fail "payment allocation cannot cross branches" "BEGIN; INSERT INTO invoices (id, invoice_no, patient_id, branch_id, status, subtotal, total, amount_paid, balance_due, created_by) VALUES ('99999999-9999-4999-8999-999999999910','INV-GUARD-XBRANCH','f0000000-0000-4000-8000-000000000003','22222222-2222-4222-8222-222222222222','DRAFT',100,100,0,100,'b0000000-0000-4000-8000-000000000004'); INSERT INTO payment_allocations (id, payment_id, invoice_id, amount) SELECT '99999999-9999-4999-8999-999999999911',p.id,'99999999-9999-4999-8999-999999999910',1 FROM payments p LIMIT 1; ROLLBACK;"
app_fail "reservation fee application cannot cross branches" "BEGIN; INSERT INTO reservation_fee_applications (id, reservation_fee_id, invoice_id, amount) VALUES ('99999999-9999-4999-8999-999999999912','a2300000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001',1); ROLLBACK;"
app_fail "refund cannot cross branches" "BEGIN; INSERT INTO refunds (id, refund_no, branch_id, payment_id, amount, reason, status, requested_by, idempotency_key) SELECT '99999999-9999-4999-8999-999999999913','RF-GUARD-XBRANCH','22222222-2222-4222-8222-222222222222',p.id,1,'guard','REQUESTED',p.received_by,'guard-xbranch' FROM payments p LIMIT 1; ROLLBACK;"
sql_ok "posted refund fixture inserted" "INSERT INTO refunds (id, refund_no, branch_id, payment_id, amount, reason, status, requested_by, approved_by, approved_at, posted_at, idempotency_key) SELECT '99999999-9999-4999-8999-999999999914','RF-GUARD-POSTED',p.branch_id,p.id,1,'guard','POSTED',p.received_by,p.received_by,now(),now(),'guard-posted' FROM payments p LIMIT 1;"
app_fail "posted refund is immutable" "UPDATE refunds SET amount=2 WHERE id='99999999-9999-4999-8999-999999999914';"
sql_ok "posted refund fixture cleaned" "DELETE FROM refunds WHERE id='99999999-9999-4999-8999-999999999914';"
sql_ok "new-object privilege probe created" "CREATE TABLE acceptance_probe (id int);"
PROBE_PRIVS=$(test_migrator -tAc "SELECT has_table_privilege('$APP_DB_USER','acceptance_probe','SELECT')::text || ':' || has_table_privilege('$APP_DB_USER','acceptance_probe','INSERT')::text || ':' || has_table_privilege('$APP_DB_USER','acceptance_probe','UPDATE')::text || ':' || has_table_privilege('$APP_DB_USER','acceptance_probe','DELETE')::text;")
[[ "$PROBE_PRIVS" == "true:true:false:false" ]] && pass "new objects default to SELECT/INSERT only" || fail "new object privileges: $PROBE_PRIVS"
sql_ok "new-object privilege probe dropped" "DROP TABLE acceptance_probe;"
if "${COMPOSE[@]}" --profile tools run --rm -e DATABASE_URL="$(migrate_env)" -e APP_DB_USER='invalid-role' migrate migrate deploy >/tmp/stage2a-hardening-fail.out 2>&1; then fail "invalid runtime role does not fail migration"; else pass "invalid runtime role fails migration workflow"; fi
if "${COMPOSE[@]}" --profile tools run --rm -e DATABASE_URL="postgresql://${MIGRATION_DB_USER}:${MIGRATION_DB_PASSWORD}@postgres:5432/adcms_stage2a_missing" -e APP_DB_USER="$APP_DB_USER" migrate migrate deploy >/tmp/stage2a-missing-db.out 2>&1; then fail "missing database does not fail migration"; else pass "missing database fails migration"; fi

echo "=== Backup/restore rollback path ==="
"${COMPOSE[@]}" exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$TEST_DB" --format=custom > /tmp/stage2a-backup.dump
[[ -s /tmp/stage2a-backup.dump ]] && pass "pre-migration/backup dump created" || fail "backup dump empty"
"${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 -c   "DROP DATABASE IF EXISTS \"$RESTORE_DB\" WITH (FORCE);" -c   "CREATE DATABASE \"$RESTORE_DB\" OWNER \"$MIGRATION_DB_USER\";" >/dev/null
if "${COMPOSE[@]}" exec -T postgres pg_restore -U "$POSTGRES_USER" -d "$RESTORE_DB" --no-owner --no-privileges --exit-on-error < /tmp/stage2a-backup.dump >/tmp/stage2a-restore.out 2>&1; then pass "backup restore completes"; else fail "backup restore failed"; tail -10 /tmp/stage2a-restore.out; fi
RESTORED_TABLES=$("${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$RESTORE_DB" -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name NOT LIKE '_prisma%';")
RESTORED_PATIENTS=$("${COMPOSE[@]}" exec -T postgres psql -U "$POSTGRES_USER" -d "$RESTORE_DB" -tAc "SELECT count(*) FROM patients;")
[[ "$RESTORED_TABLES" == "41" ]] && pass "restored schema has 41 tables" || fail "restored tables: $RESTORED_TABLES"
[[ "$RESTORED_PATIENTS" == "3" ]] && pass "restored synthetic patient count" || fail "restored patients: $RESTORED_PATIENTS"
rm -f /tmp/stage2a-backup.dump

echo
echo "=== Test summary: $PASS passed, $FAIL failed ==="
[[ "$FAIL" -eq 0 ]]
