-- Stage 2A runtime privilege hardening.
-- Executed by the migration job after `prisma migrate deploy` as the migration
-- owner. __APP_DB_USER__ is substituted by the entrypoint; role names are
-- validated before substitution.
--
-- Policy: deny all table/schema privileges, then grant only the operations the
-- runtime needs. Append-only and immutable tables receive no UPDATE/DELETE.

REVOKE ALL ON SCHEMA public FROM "__APP_DB_USER__";
GRANT USAGE ON SCHEMA public TO "__APP_DB_USER__";

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM "__APP_DB_USER__";
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM "__APP_DB_USER__";

GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA public TO "__APP_DB_USER__";
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO "__APP_DB_USER__";

-- Mutable lifecycle/config records. Append-only/immutable tables are omitted.
GRANT UPDATE ON
  branches,
  branch_operating_hours,
  users,
  roles,
  user_branches,
  sessions,
  patients,
  patient_documents,
  patient_medical_histories,
  dentists,
  dentist_branches,
  dentist_schedules,
  dentist_unavailability,
  service_categories,
  services,
  branch_service_prices,
  appointments,
  reservation_fees,
  invoices,
  invoice_items,
  refunds,
  hmo_providers,
  patient_hmo_memberships,
  hmo_authorizations,
  hmo_claims,
  system_settings,
  mfa_recovery_codes
TO "__APP_DB_USER__";

-- Assignment/configuration rows that may be removed. No business/financial or
-- audit row is deletable.
GRANT DELETE ON
  branch_holidays,
  user_roles,
  role_permissions,
  user_branches,
  dentist_branches,
  dentist_service_eligibility,
  sessions,
  mfa_recovery_codes
TO "__APP_DB_USER__";

REVOKE ALL ON _prisma_migrations FROM "__APP_DB_USER__";

-- New objects created by future migrations default to SELECT/INSERT only.
DO $do$
BEGIN
  EXECUTE format(
    'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON TABLES FROM %I',
    current_user, '__APP_DB_USER__'
  );
  EXECUTE format(
    'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public GRANT SELECT, INSERT ON TABLES TO %I',
    current_user, '__APP_DB_USER__'
  );
  EXECUTE format(
    'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I',
    current_user, '__APP_DB_USER__'
  );
  EXECUTE format(
    'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO %I',
    current_user, '__APP_DB_USER__'
  );
END
$do$;

-- PUBLIC should not have database-level connect/temp grants.
DO $do$
BEGIN
  EXECUTE format(
    'REVOKE CONNECT, TEMPORARY ON DATABASE %I FROM PUBLIC',
    current_database()
  );
END
$do$;
