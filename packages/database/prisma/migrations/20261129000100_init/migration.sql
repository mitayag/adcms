-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING_PAYMENT', 'PENDING_CONFIRMATION', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW', 'EXPIRED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'HMO', 'E_WALLET', 'BANK_TRANSFER');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'VOID');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('POSTED', 'REVERSED');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'POSTED');

-- CreateEnum
CREATE TYPE "ReservationFeeStatus" AS ENUM ('PENDING', 'PAID', 'APPLIED', 'PARTIALLY_REFUNDED', 'REFUNDED', 'FORFEITED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "HmoClaimStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'PARTIALLY_SETTLED', 'SETTLED', 'REJECTED', 'DISPUTED');

-- CreateEnum
CREATE TYPE "UnavailabilityType" AS ENUM ('BREAK', 'LEAVE', 'BLOCK');

-- CreateEnum
CREATE TYPE "AdjustmentType" AS ENUM ('DISCOUNT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('ID', 'CONSENT', 'HMO', 'CLINICAL', 'OTHER');

-- CreateEnum
CREATE TYPE "SettingScope" AS ENUM ('GLOBAL', 'BRANCH');

-- CreateTable
CREATE TABLE "branches" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "contact_phone" TEXT,
    "contact_email" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Manila',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branch_operating_hours" (
    "id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "day_of_week" SMALLINT NOT NULL,
    "opens_at" TIME(6) NOT NULL,
    "closes_at" TIME(6) NOT NULL,
    "is_closed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "branch_operating_hours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branch_holidays" (
    "id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "holiday_date" DATE NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "branch_holidays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "mfa_enabled" BOOLEAN NOT NULL DEFAULT false,
    "mfa_secret_enc" BYTEA,
    "failed_login_count" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMPTZ(6),
    "last_login_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "user_branches" (
    "user_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_branches_pkey" PRIMARY KEY ("user_id","branch_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "idle_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "absolute_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "ip" INET,
    "user_agent" TEXT,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patients" (
    "id" UUID NOT NULL,
    "patient_no" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "middle_name" TEXT,
    "last_name" TEXT NOT NULL,
    "suffix" TEXT,
    "birth_date" DATE,
    "sex" TEXT,
    "contact_phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "civil_status" TEXT,
    "created_branch_id" UUID NOT NULL,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "archived_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_documents" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "category" "DocumentCategory" NOT NULL DEFAULT 'OTHER',
    "file_name" TEXT NOT NULL,
    "storage_key" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "sha256" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archived_at" TIMESTAMPTZ(6),

    CONSTRAINT "patient_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_medical_histories" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "allergies" TEXT,
    "conditions" TEXT,
    "medications" TEXT,
    "notes_encrypted" BYTEA,
    "recorded_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "patient_medical_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dentists" (
    "id" UUID NOT NULL,
    "dentist_no" TEXT NOT NULL,
    "user_id" UUID,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "license_no" TEXT,
    "bio" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "dentists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dentist_branches" (
    "dentist_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dentist_branches_pkey" PRIMARY KEY ("dentist_id","branch_id")
);

-- CreateTable
CREATE TABLE "dentist_schedules" (
    "id" UUID NOT NULL,
    "dentist_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "day_of_week" SMALLINT NOT NULL,
    "start_time" TIME(6) NOT NULL,
    "end_time" TIME(6) NOT NULL,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "dentist_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dentist_unavailability" (
    "id" UUID NOT NULL,
    "dentist_id" UUID NOT NULL,
    "branch_id" UUID,
    "type" "UnavailabilityType" NOT NULL,
    "start_at" TIMESTAMPTZ(6) NOT NULL,
    "end_at" TIMESTAMPTZ(6) NOT NULL,
    "reason" TEXT,
    "approved_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dentist_unavailability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_categories" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "service_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category_id" UUID NOT NULL,
    "description" TEXT,
    "default_duration_min" INTEGER NOT NULL DEFAULT 60,
    "default_reservation_fee" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branch_service_prices" (
    "id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "price" DECIMAL(14,2) NOT NULL,
    "reservation_fee_override" DECIMAL(14,2),
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "branch_service_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dentist_service_eligibility" (
    "dentist_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dentist_service_eligibility_pkey" PRIMARY KEY ("dentist_id","service_id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" UUID NOT NULL,
    "appointment_no" TEXT NOT NULL,
    "patient_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "dentist_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "start_at" TIMESTAMPTZ(6) NOT NULL,
    "end_at" TIMESTAMPTZ(6) NOT NULL,
    "status" "AppointmentStatus" NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'STAFF',
    "created_by" UUID NOT NULL,
    "cancellation_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointment_status_history" (
    "id" UUID NOT NULL,
    "appointment_id" UUID NOT NULL,
    "from_status" "AppointmentStatus",
    "to_status" "AppointmentStatus" NOT NULL,
    "changed_by" UUID NOT NULL,
    "reason" TEXT,
    "changed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "appointment_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointment_schedule_history" (
    "id" UUID NOT NULL,
    "appointment_id" UUID NOT NULL,
    "previous_dentist_id" UUID NOT NULL,
    "previous_branch_id" UUID NOT NULL,
    "previous_start_at" TIMESTAMPTZ(6) NOT NULL,
    "previous_end_at" TIMESTAMPTZ(6) NOT NULL,
    "new_dentist_id" UUID NOT NULL,
    "new_branch_id" UUID NOT NULL,
    "new_start_at" TIMESTAMPTZ(6) NOT NULL,
    "new_end_at" TIMESTAMPTZ(6) NOT NULL,
    "reason" TEXT,
    "changed_by" UUID NOT NULL,
    "changed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "appointment_schedule_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservation_fees" (
    "id" UUID NOT NULL,
    "appointment_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'PHP',
    "status" "ReservationFeeStatus" NOT NULL DEFAULT 'PENDING',
    "payment_reference" TEXT,
    "paid_at" TIMESTAMPTZ(6),
    "recorded_by" UUID NOT NULL,
    "idempotency_key" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "reservation_fees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservation_fee_applications" (
    "id" UUID NOT NULL,
    "reservation_fee_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservation_fee_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "invoice_no" TEXT NOT NULL,
    "patient_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "source_appointment_id" UUID,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "currency" CHAR(3) NOT NULL DEFAULT 'PHP',
    "subtotal" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "discount_total" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "adjustment_total" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "amount_paid" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "balance_due" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "issued_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "idempotency_key" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_items" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "service_code_snapshot" TEXT NOT NULL,
    "description_snapshot" TEXT NOT NULL,
    "unit_price" DECIMAL(14,2) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "discount_amount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "line_total" DECIMAL(14,2) NOT NULL,
    "price_snapshot" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_adjustments" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "type" "AdjustmentType" NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "approved_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_adjustments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "payment_no" TEXT NOT NULL,
    "branch_id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'PHP',
    "status" "PaymentStatus" NOT NULL DEFAULT 'POSTED',
    "received_by" UUID NOT NULL,
    "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reference_no" TEXT,
    "metadata" JSONB,
    "reversal_of_payment_id" UUID,
    "idempotency_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_allocations" (
    "id" UUID NOT NULL,
    "payment_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refunds" (
    "id" UUID NOT NULL,
    "refund_no" TEXT NOT NULL,
    "branch_id" UUID NOT NULL,
    "payment_id" UUID,
    "invoice_id" UUID,
    "reservation_fee_id" UUID,
    "amount" DECIMAL(14,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'REQUESTED',
    "requested_by" UUID NOT NULL,
    "approved_by" UUID,
    "approved_at" TIMESTAMPTZ(6),
    "posted_at" TIMESTAMPTZ(6),
    "idempotency_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "refunds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_providers" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact_info" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "hmo_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_hmo_memberships" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "hmo_provider_id" UUID NOT NULL,
    "member_no" TEXT NOT NULL,
    "plan" TEXT,
    "valid_from" DATE,
    "valid_to" DATE,
    "verification_status" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "verified_by" UUID,
    "verified_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "patient_hmo_memberships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_authorizations" (
    "id" UUID NOT NULL,
    "membership_id" UUID NOT NULL,
    "loa_no" TEXT NOT NULL,
    "approved_amount" DECIMAL(14,2),
    "valid_from" DATE,
    "valid_to" DATE,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "document_ref" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "hmo_authorizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_claims" (
    "id" UUID NOT NULL,
    "claim_no" TEXT NOT NULL,
    "invoice_id" UUID NOT NULL,
    "membership_id" UUID NOT NULL,
    "authorization_id" UUID,
    "branch_id" UUID NOT NULL,
    "claimed_amount" DECIMAL(14,2) NOT NULL,
    "covered_amount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "patient_copay" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "status" "HmoClaimStatus" NOT NULL DEFAULT 'DRAFT',
    "submitted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "hmo_claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_settlements" (
    "id" UUID NOT NULL,
    "settlement_no" TEXT NOT NULL,
    "hmo_provider_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'PHP',
    "received_at" TIMESTAMPTZ(6) NOT NULL,
    "reference_no" TEXT,
    "status" TEXT NOT NULL DEFAULT 'POSTED',
    "idempotency_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hmo_settlements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_settlement_allocations" (
    "id" UUID NOT NULL,
    "settlement_id" UUID NOT NULL,
    "claim_id" UUID NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hmo_settlement_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actor_user_id" UUID,
    "actor_type" TEXT NOT NULL,
    "branch_id" UUID,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID,
    "before_summary" JSONB,
    "after_summary" JSONB,
    "ip" INET,
    "user_agent" TEXT,
    "request_id" TEXT,
    "severity" TEXT NOT NULL DEFAULT 'INFO',

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "scope" "SettingScope" NOT NULL DEFAULT 'GLOBAL',
    "branch_id" UUID,
    "value" JSONB NOT NULL,
    "description" TEXT,
    "updated_by" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "branches_code_key" ON "branches"("code");

-- CreateIndex
CREATE INDEX "branches_is_active_idx" ON "branches"("is_active");

-- CreateIndex
CREATE INDEX "branch_operating_hours_branch_id_day_of_week_idx" ON "branch_operating_hours"("branch_id", "day_of_week");

-- CreateIndex
CREATE UNIQUE INDEX "branch_operating_hours_branch_id_day_of_week_key" ON "branch_operating_hours"("branch_id", "day_of_week");

-- CreateIndex
CREATE INDEX "branch_holidays_branch_id_holiday_date_idx" ON "branch_holidays"("branch_id", "holiday_date");

-- CreateIndex
CREATE UNIQUE INDEX "branch_holidays_branch_id_holiday_date_key" ON "branch_holidays"("branch_id", "holiday_date");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_is_active_idx" ON "users"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "roles_key_key" ON "roles"("key");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_key_key" ON "permissions"("key");

-- CreateIndex
CREATE INDEX "user_roles_role_id_idx" ON "user_roles"("role_id");

-- CreateIndex
CREATE INDEX "role_permissions_permission_id_idx" ON "role_permissions"("permission_id");

-- CreateIndex
CREATE INDEX "user_branches_branch_id_idx" ON "user_branches"("branch_id");

-- CreateIndex
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

-- CreateIndex
CREATE INDEX "sessions_absolute_expires_at_idx" ON "sessions"("absolute_expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "patients_patient_no_key" ON "patients"("patient_no");

-- CreateIndex
CREATE INDEX "patients_last_name_first_name_birth_date_idx" ON "patients"("last_name", "first_name", "birth_date");

-- CreateIndex
CREATE INDEX "patients_created_branch_id_idx" ON "patients"("created_branch_id");

-- CreateIndex
CREATE UNIQUE INDEX "patient_documents_storage_key_key" ON "patient_documents"("storage_key");

-- CreateIndex
CREATE INDEX "patient_documents_patient_id_idx" ON "patient_documents"("patient_id");

-- CreateIndex
CREATE INDEX "patient_documents_branch_id_idx" ON "patient_documents"("branch_id");

-- CreateIndex
CREATE INDEX "patient_documents_sha256_idx" ON "patient_documents"("sha256");

-- CreateIndex
CREATE UNIQUE INDEX "patient_medical_histories_patient_id_key" ON "patient_medical_histories"("patient_id");

-- CreateIndex
CREATE UNIQUE INDEX "dentists_dentist_no_key" ON "dentists"("dentist_no");

-- CreateIndex
CREATE UNIQUE INDEX "dentists_user_id_key" ON "dentists"("user_id");

-- CreateIndex
CREATE INDEX "dentists_is_active_idx" ON "dentists"("is_active");

-- CreateIndex
CREATE INDEX "dentist_branches_branch_id_idx" ON "dentist_branches"("branch_id");

-- CreateIndex
CREATE INDEX "dentist_schedules_dentist_id_day_of_week_idx" ON "dentist_schedules"("dentist_id", "day_of_week");

-- CreateIndex
CREATE UNIQUE INDEX "dentist_schedules_dentist_id_branch_id_day_of_week_effectiv_key" ON "dentist_schedules"("dentist_id", "branch_id", "day_of_week", "effective_from");

-- CreateIndex
CREATE INDEX "dentist_unavailability_dentist_id_start_at_end_at_idx" ON "dentist_unavailability"("dentist_id", "start_at", "end_at");

-- CreateIndex
CREATE UNIQUE INDEX "service_categories_key_key" ON "service_categories"("key");

-- CreateIndex
CREATE INDEX "service_categories_sort_order_idx" ON "service_categories"("sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "services_code_key" ON "services"("code");

-- CreateIndex
CREATE INDEX "services_category_id_idx" ON "services"("category_id");

-- CreateIndex
CREATE INDEX "services_is_active_idx" ON "services"("is_active");

-- CreateIndex
CREATE INDEX "branch_service_prices_branch_id_service_id_idx" ON "branch_service_prices"("branch_id", "service_id");

-- CreateIndex
CREATE UNIQUE INDEX "branch_service_prices_branch_id_service_id_effective_from_key" ON "branch_service_prices"("branch_id", "service_id", "effective_from");

-- CreateIndex
CREATE INDEX "dentist_service_eligibility_service_id_idx" ON "dentist_service_eligibility"("service_id");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_appointment_no_key" ON "appointments"("appointment_no");

-- CreateIndex
CREATE INDEX "appointments_dentist_id_start_at_idx" ON "appointments"("dentist_id", "start_at");

-- CreateIndex
CREATE INDEX "appointments_branch_id_start_at_idx" ON "appointments"("branch_id", "start_at");

-- CreateIndex
CREATE INDEX "appointments_patient_id_start_at_idx" ON "appointments"("patient_id", "start_at");

-- CreateIndex
CREATE INDEX "appointments_status_idx" ON "appointments"("status");

-- CreateIndex
CREATE INDEX "appointment_status_history_appointment_id_changed_at_idx" ON "appointment_status_history"("appointment_id", "changed_at");

-- CreateIndex
CREATE INDEX "appointment_schedule_history_appointment_id_changed_at_idx" ON "appointment_schedule_history"("appointment_id", "changed_at");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_fees_appointment_id_key" ON "reservation_fees"("appointment_id");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_fees_idempotency_key_key" ON "reservation_fees"("idempotency_key");

-- CreateIndex
CREATE INDEX "reservation_fees_appointment_id_idx" ON "reservation_fees"("appointment_id");

-- CreateIndex
CREATE INDEX "reservation_fees_status_idx" ON "reservation_fees"("status");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_fee_applications_reservation_fee_id_key" ON "reservation_fee_applications"("reservation_fee_id");

-- CreateIndex
CREATE INDEX "reservation_fee_applications_invoice_id_idx" ON "reservation_fee_applications"("invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoice_no_key" ON "invoices"("invoice_no");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_idempotency_key_key" ON "invoices"("idempotency_key");

-- CreateIndex
CREATE INDEX "invoices_patient_id_idx" ON "invoices"("patient_id");

-- CreateIndex
CREATE INDEX "invoices_branch_id_issued_at_idx" ON "invoices"("branch_id", "issued_at");

-- CreateIndex
CREATE INDEX "invoices_status_idx" ON "invoices"("status");

-- CreateIndex
CREATE INDEX "invoice_items_invoice_id_idx" ON "invoice_items"("invoice_id");

-- CreateIndex
CREATE INDEX "invoice_items_service_id_idx" ON "invoice_items"("service_id");

-- CreateIndex
CREATE INDEX "invoice_adjustments_invoice_id_idx" ON "invoice_adjustments"("invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_payment_no_key" ON "payments"("payment_no");

-- CreateIndex
CREATE UNIQUE INDEX "payments_idempotency_key_key" ON "payments"("idempotency_key");

-- CreateIndex
CREATE INDEX "payments_branch_id_received_at_idx" ON "payments"("branch_id", "received_at");

-- CreateIndex
CREATE INDEX "payments_patient_id_idx" ON "payments"("patient_id");

-- CreateIndex
CREATE INDEX "payments_status_idx" ON "payments"("status");

-- CreateIndex
CREATE INDEX "payment_allocations_invoice_id_idx" ON "payment_allocations"("invoice_id");

-- CreateIndex
CREATE INDEX "payment_allocations_payment_id_idx" ON "payment_allocations"("payment_id");

-- CreateIndex
CREATE UNIQUE INDEX "payment_allocations_payment_id_invoice_id_key" ON "payment_allocations"("payment_id", "invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "refunds_refund_no_key" ON "refunds"("refund_no");

-- CreateIndex
CREATE UNIQUE INDEX "refunds_idempotency_key_key" ON "refunds"("idempotency_key");

-- CreateIndex
CREATE INDEX "refunds_branch_id_posted_at_idx" ON "refunds"("branch_id", "posted_at");

-- CreateIndex
CREATE INDEX "refunds_payment_id_idx" ON "refunds"("payment_id");

-- CreateIndex
CREATE INDEX "refunds_reservation_fee_id_idx" ON "refunds"("reservation_fee_id");

-- CreateIndex
CREATE INDEX "refunds_status_idx" ON "refunds"("status");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_providers_code_key" ON "hmo_providers"("code");

-- CreateIndex
CREATE INDEX "hmo_providers_is_active_idx" ON "hmo_providers"("is_active");

-- CreateIndex
CREATE INDEX "patient_hmo_memberships_patient_id_idx" ON "patient_hmo_memberships"("patient_id");

-- CreateIndex
CREATE INDEX "patient_hmo_memberships_hmo_provider_id_idx" ON "patient_hmo_memberships"("hmo_provider_id");

-- CreateIndex
CREATE UNIQUE INDEX "patient_hmo_memberships_patient_id_hmo_provider_id_member_n_key" ON "patient_hmo_memberships"("patient_id", "hmo_provider_id", "member_no");

-- CreateIndex
CREATE INDEX "hmo_authorizations_membership_id_idx" ON "hmo_authorizations"("membership_id");

-- CreateIndex
CREATE INDEX "hmo_authorizations_status_idx" ON "hmo_authorizations"("status");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_authorizations_membership_id_loa_no_key" ON "hmo_authorizations"("membership_id", "loa_no");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_claims_claim_no_key" ON "hmo_claims"("claim_no");

-- CreateIndex
CREATE INDEX "hmo_claims_branch_id_status_idx" ON "hmo_claims"("branch_id", "status");

-- CreateIndex
CREATE INDEX "hmo_claims_invoice_id_idx" ON "hmo_claims"("invoice_id");

-- CreateIndex
CREATE INDEX "hmo_claims_membership_id_idx" ON "hmo_claims"("membership_id");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_settlements_settlement_no_key" ON "hmo_settlements"("settlement_no");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_settlements_idempotency_key_key" ON "hmo_settlements"("idempotency_key");

-- CreateIndex
CREATE INDEX "hmo_settlements_hmo_provider_id_received_at_idx" ON "hmo_settlements"("hmo_provider_id", "received_at");

-- CreateIndex
CREATE INDEX "hmo_settlements_branch_id_idx" ON "hmo_settlements"("branch_id");

-- CreateIndex
CREATE INDEX "hmo_settlement_allocations_claim_id_idx" ON "hmo_settlement_allocations"("claim_id");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_settlement_allocations_settlement_id_claim_id_key" ON "hmo_settlement_allocations"("settlement_id", "claim_id");

-- CreateIndex
CREATE INDEX "audit_logs_occurred_at_idx" ON "audit_logs"("occurred_at");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_actor_user_id_idx" ON "audit_logs"("actor_user_id");

-- CreateIndex
CREATE INDEX "audit_logs_branch_id_occurred_at_idx" ON "audit_logs"("branch_id", "occurred_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "system_settings_key_idx" ON "system_settings"("key");

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_scope_branch_id_key" ON "system_settings"("key", "scope", "branch_id");

-- AddForeignKey
ALTER TABLE "branch_operating_hours" ADD CONSTRAINT "branch_operating_hours_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branch_holidays" ADD CONSTRAINT "branch_holidays_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_branches" ADD CONSTRAINT "user_branches_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_branches" ADD CONSTRAINT "user_branches_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patients" ADD CONSTRAINT "patients_created_branch_id_fkey" FOREIGN KEY ("created_branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_documents" ADD CONSTRAINT "patient_documents_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_medical_histories" ADD CONSTRAINT "patient_medical_histories_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_medical_histories" ADD CONSTRAINT "patient_medical_histories_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentists" ADD CONSTRAINT "dentists_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_branches" ADD CONSTRAINT "dentist_branches_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_branches" ADD CONSTRAINT "dentist_branches_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_schedules" ADD CONSTRAINT "dentist_schedules_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_schedules" ADD CONSTRAINT "dentist_schedules_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_unavailability" ADD CONSTRAINT "dentist_unavailability_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_unavailability" ADD CONSTRAINT "dentist_unavailability_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_unavailability" ADD CONSTRAINT "dentist_unavailability_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branch_service_prices" ADD CONSTRAINT "branch_service_prices_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "branch_service_prices" ADD CONSTRAINT "branch_service_prices_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_service_eligibility" ADD CONSTRAINT "dentist_service_eligibility_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "dentists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dentist_service_eligibility" ADD CONSTRAINT "dentist_service_eligibility_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_status_history" ADD CONSTRAINT "appointment_status_history_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_status_history" ADD CONSTRAINT "appointment_status_history_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_previous_dentist_id_fkey" FOREIGN KEY ("previous_dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_new_dentist_id_fkey" FOREIGN KEY ("new_dentist_id") REFERENCES "dentists"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_previous_branch_id_fkey" FOREIGN KEY ("previous_branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_new_branch_id_fkey" FOREIGN KEY ("new_branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_schedule_history" ADD CONSTRAINT "appointment_schedule_history_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_fees" ADD CONSTRAINT "reservation_fees_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_fees" ADD CONSTRAINT "reservation_fees_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_fees" ADD CONSTRAINT "reservation_fees_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_fee_applications" ADD CONSTRAINT "reservation_fee_applications_reservation_fee_id_fkey" FOREIGN KEY ("reservation_fee_id") REFERENCES "reservation_fees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_fee_applications" ADD CONSTRAINT "reservation_fee_applications_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_source_appointment_id_fkey" FOREIGN KEY ("source_appointment_id") REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_adjustments" ADD CONSTRAINT "invoice_adjustments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_adjustments" ADD CONSTRAINT "invoice_adjustments_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_received_by_fkey" FOREIGN KEY ("received_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_reversal_of_payment_id_fkey" FOREIGN KEY ("reversal_of_payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_reservation_fee_id_fkey" FOREIGN KEY ("reservation_fee_id") REFERENCES "reservation_fees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_hmo_memberships" ADD CONSTRAINT "patient_hmo_memberships_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_hmo_memberships" ADD CONSTRAINT "patient_hmo_memberships_hmo_provider_id_fkey" FOREIGN KEY ("hmo_provider_id") REFERENCES "hmo_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_hmo_memberships" ADD CONSTRAINT "patient_hmo_memberships_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_authorizations" ADD CONSTRAINT "hmo_authorizations_membership_id_fkey" FOREIGN KEY ("membership_id") REFERENCES "patient_hmo_memberships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_claims" ADD CONSTRAINT "hmo_claims_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_claims" ADD CONSTRAINT "hmo_claims_membership_id_fkey" FOREIGN KEY ("membership_id") REFERENCES "patient_hmo_memberships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_claims" ADD CONSTRAINT "hmo_claims_authorization_id_fkey" FOREIGN KEY ("authorization_id") REFERENCES "hmo_authorizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_claims" ADD CONSTRAINT "hmo_claims_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_settlements" ADD CONSTRAINT "hmo_settlements_hmo_provider_id_fkey" FOREIGN KEY ("hmo_provider_id") REFERENCES "hmo_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_settlements" ADD CONSTRAINT "hmo_settlements_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_settlement_allocations" ADD CONSTRAINT "hmo_settlement_allocations_settlement_id_fkey" FOREIGN KEY ("settlement_id") REFERENCES "hmo_settlements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_settlement_allocations" ADD CONSTRAINT "hmo_settlement_allocations_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "hmo_claims"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_settings" ADD CONSTRAINT "system_settings_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_settings" ADD CONSTRAINT "system_settings_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- =====================================================================
-- Stage 2A integrity constraints not expressible in the Prisma schema.
-- Requires the btree_gist extension (created by the PostgreSQL init job
-- or by the environment administrator before migration deploy).
-- =====================================================================

-- Appointment scheduling integrity
ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_end_after_start" CHECK ("end_at" > "start_at");

CREATE UNIQUE INDEX "appointments_id_branch_unique" ON "appointments" ("id", "branch_id");
CREATE UNIQUE INDEX "appointments_id_patient_unique" ON "appointments" ("id", "patient_id");

ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_dentist_branch_fk"
  FOREIGN KEY ("dentist_id", "branch_id")
  REFERENCES "dentist_branches" ("dentist_id", "branch_id");

ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_dentist_no_overlap"
  EXCLUDE USING gist (
    "dentist_id" WITH =,
    tstzrange("start_at", "end_at", '[)') WITH &&
  )
  WHERE ("status" IN ('PENDING_PAYMENT','PENDING_CONFIRMATION','CONFIRMED','CHECKED_IN','IN_PROGRESS'));

-- Branch consistency for branch-owned children
ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_source_appointment_branch_fk"
  FOREIGN KEY ("source_appointment_id", "branch_id")
  REFERENCES "appointments" ("id", "branch_id");

ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_source_appointment_patient_fk"
  FOREIGN KEY ("source_appointment_id", "patient_id")
  REFERENCES "appointments" ("id", "patient_id");

ALTER TABLE "reservation_fees"
  ADD CONSTRAINT "reservation_fees_appointment_branch_fk"
  FOREIGN KEY ("appointment_id", "branch_id")
  REFERENCES "appointments" ("id", "branch_id");

CREATE UNIQUE INDEX "invoices_id_branch_unique" ON "invoices" ("id", "branch_id");

ALTER TABLE "hmo_claims"
  ADD CONSTRAINT "hmo_claims_invoice_branch_fk"
  FOREIGN KEY ("invoice_id", "branch_id")
  REFERENCES "invoices" ("id", "branch_id");

-- Primary branch uniqueness (partial unique indexes)
CREATE UNIQUE INDEX "user_branches_one_primary" ON "user_branches" ("user_id") WHERE "is_primary";
CREATE UNIQUE INDEX "dentist_branches_one_primary" ON "dentist_branches" ("dentist_id") WHERE "is_primary";

-- One global/branch-scoped setting per key (NULL-safe expression index)
CREATE UNIQUE INDEX "system_settings_key_scope_branch_unique"
  ON "system_settings" ("key", "scope", COALESCE("branch_id", '00000000-0000-0000-0000-000000000000'));

-- Branch configuration checks
ALTER TABLE "branch_operating_hours"
  ADD CONSTRAINT "branch_operating_hours_day_of_week" CHECK ("day_of_week" BETWEEN 0 AND 6);
ALTER TABLE "branch_operating_hours"
  ADD CONSTRAINT "branch_operating_hours_time_order" CHECK ("is_closed" OR "closes_at" > "opens_at");

-- Service/pricing checks
ALTER TABLE "services"
  ADD CONSTRAINT "services_duration_positive" CHECK ("default_duration_min" > 0);
ALTER TABLE "services"
  ADD CONSTRAINT "services_reservation_fee_nonnegative" CHECK ("default_reservation_fee" >= 0);
ALTER TABLE "branch_service_prices"
  ADD CONSTRAINT "branch_service_prices_price_nonnegative" CHECK ("price" >= 0);
ALTER TABLE "branch_service_prices"
  ADD CONSTRAINT "branch_service_prices_fee_nonnegative" CHECK ("reservation_fee_override" IS NULL OR "reservation_fee_override" >= 0);
ALTER TABLE "branch_service_prices"
  ADD CONSTRAINT "branch_service_prices_date_order" CHECK ("effective_to" IS NULL OR "effective_to" >= "effective_from");

-- Dentist schedule checks
ALTER TABLE "dentist_schedules"
  ADD CONSTRAINT "dentist_schedules_day_of_week" CHECK ("day_of_week" BETWEEN 0 AND 6);
ALTER TABLE "dentist_schedules"
  ADD CONSTRAINT "dentist_schedules_time_order" CHECK ("end_time" > "start_time");
ALTER TABLE "dentist_schedules"
  ADD CONSTRAINT "dentist_schedules_date_order" CHECK ("effective_to" IS NULL OR "effective_to" >= "effective_from");
ALTER TABLE "dentist_unavailability"
  ADD CONSTRAINT "dentist_unavailability_time_order" CHECK ("end_at" > "start_at");

-- Financial checks (exact numeric, no negative money)
ALTER TABLE "reservation_fees"
  ADD CONSTRAINT "reservation_fees_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "reservation_fee_applications"
  ADD CONSTRAINT "reservation_fee_applications_amount_positive" CHECK ("amount" > 0);

ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_money_nonnegative" CHECK (
    "subtotal" >= 0 AND "discount_total" >= 0 AND "adjustment_total" >= 0
    AND "total" >= 0 AND "amount_paid" >= 0 AND "balance_due" >= 0
  );
ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_balance_equation" CHECK ("balance_due" = "total" - "amount_paid");

ALTER TABLE "invoice_items"
  ADD CONSTRAINT "invoice_items_quantity_positive" CHECK ("quantity" > 0);
ALTER TABLE "invoice_items"
  ADD CONSTRAINT "invoice_items_money_nonnegative" CHECK ("unit_price" >= 0 AND "discount_amount" >= 0 AND "line_total" >= 0);
ALTER TABLE "invoice_items"
  ADD CONSTRAINT "invoice_items_line_total_equation" CHECK ("line_total" = ("unit_price" * "quantity") - "discount_amount");

ALTER TABLE "invoice_adjustments"
  ADD CONSTRAINT "invoice_adjustments_amount_positive" CHECK ("amount" > 0);

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "payment_allocations"
  ADD CONSTRAINT "payment_allocations_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "refunds"
  ADD CONSTRAINT "refunds_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "refunds"
  ADD CONSTRAINT "refunds_one_source" CHECK (
    (CASE WHEN "payment_id" IS NOT NULL THEN 1 ELSE 0 END
     + CASE WHEN "invoice_id" IS NOT NULL THEN 1 ELSE 0 END
     + CASE WHEN "reservation_fee_id" IS NOT NULL THEN 1 ELSE 0 END) = 1
  );

-- HMO checks
ALTER TABLE "hmo_authorizations"
  ADD CONSTRAINT "hmo_authorizations_amount_nonnegative" CHECK ("approved_amount" IS NULL OR "approved_amount" >= 0);
ALTER TABLE "hmo_claims"
  ADD CONSTRAINT "hmo_claims_amounts_nonnegative" CHECK ("claimed_amount" >= 0 AND "covered_amount" >= 0 AND "patient_copay" >= 0);
ALTER TABLE "hmo_claims"
  ADD CONSTRAINT "hmo_claims_covered_copay_bounded" CHECK ("covered_amount" + "patient_copay" <= "claimed_amount");
ALTER TABLE "hmo_settlements"
  ADD CONSTRAINT "hmo_settlements_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "hmo_settlement_allocations"
  ADD CONSTRAINT "hmo_settlement_allocations_amount_positive" CHECK ("amount" > 0);

-- Security/audit/configuration checks
ALTER TABLE "users"
  ADD CONSTRAINT "users_failed_login_nonnegative" CHECK ("failed_login_count" >= 0);
ALTER TABLE "sessions"
  ADD CONSTRAINT "sessions_expiry_order" CHECK ("absolute_expires_at" > "created_at" AND "idle_expires_at" > "created_at");
ALTER TABLE "audit_logs"
  ADD CONSTRAINT "audit_logs_severity" CHECK ("severity" IN ('INFO','WARN','SECURITY','CRITICAL'));
ALTER TABLE "system_settings"
  ADD CONSTRAINT "system_settings_scope_branch" CHECK (
    ("scope" = 'BRANCH' AND "branch_id" IS NOT NULL) OR
    ("scope" = 'GLOBAL' AND "branch_id" IS NULL)
  );
