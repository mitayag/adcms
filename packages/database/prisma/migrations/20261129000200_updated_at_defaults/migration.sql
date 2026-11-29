-- Align database-side updated_at defaults with Prisma @updatedAt semantics.
-- Prisma sets these values client-side; raw SQL and migration fixtures need a
-- safe database default. Existing rows keep their current values.

ALTER TABLE "branches" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "branch_operating_hours" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "users" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "roles" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "dentists" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "dentist_schedules" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "services" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "invoices" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "refunds" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "hmo_providers" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "patient_hmo_memberships" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "hmo_authorizations" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "hmo_claims" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "system_settings" ALTER COLUMN "updated_at" SET DEFAULT now();
