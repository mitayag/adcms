-- Stage 2A acceptance remediation: identifier, retention, financial and
-- cross-branch integrity guards identified during independent review.

-- Case-insensitive/nonblank identity keys
CREATE UNIQUE INDEX "branches_code_lower_unique" ON "branches" (lower("code"));
CREATE UNIQUE INDEX "users_email_lower_unique" ON "users" (lower("email"));
ALTER TABLE "branches"
  ADD CONSTRAINT "branches_code_nonblank" CHECK (length(btrim("code")) > 0);
ALTER TABLE "users"
  ADD CONSTRAINT "users_email_nonblank" CHECK (length(btrim("email")) > 0);

-- Patient validity
ALTER TABLE "patients"
  ADD CONSTRAINT "patients_sex_valid" CHECK (
    "sex" IS NULL OR "sex" IN ('MALE','FEMALE','OTHER','UNSPECIFIED')
  );
ALTER TABLE "patients"
  ADD CONSTRAINT "patients_birth_date_not_future" CHECK (
    "birth_date" IS NULL OR "birth_date" <= CURRENT_DATE
  );

-- Document metadata and HMO date validity
ALTER TABLE "patient_documents"
  ADD CONSTRAINT "patient_documents_size_positive" CHECK ("size_bytes" > 0);
ALTER TABLE "patient_hmo_memberships"
  ADD CONSTRAINT "patient_hmo_memberships_date_order" CHECK (
    "valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from"
  );
ALTER TABLE "hmo_authorizations"
  ADD CONSTRAINT "hmo_authorizations_date_order" CHECK (
    "valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from"
  );

-- Schedule history must describe valid ranges
ALTER TABLE "appointment_schedule_history"
  ADD CONSTRAINT "appointment_schedule_history_previous_order" CHECK (
    "previous_end_at" > "previous_start_at"
  );
ALTER TABLE "appointment_schedule_history"
  ADD CONSTRAINT "appointment_schedule_history_new_order" CHECK (
    "new_end_at" > "new_start_at"
  );

-- Posted refunds require approval
ALTER TABLE "refunds"
  ADD CONSTRAINT "refunds_posted_requires_approval" CHECK (
    "status" <> 'POSTED' OR "approved_by" IS NOT NULL
  );

-- Range index for availability/unavailability queries
CREATE INDEX "dentist_unavailability_range_gist"
  ON "dentist_unavailability" USING gist (tstzrange("start_at", "end_at"));

-- Cross-branch financial guards
CREATE OR REPLACE FUNCTION "adcms_guard_payment_allocation_branch"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  payment_branch uuid;
  invoice_branch uuid;
BEGIN
  SELECT "branch_id" INTO payment_branch FROM "payments" WHERE "id" = NEW."payment_id";
  SELECT "branch_id" INTO invoice_branch FROM "invoices" WHERE "id" = NEW."invoice_id";
  IF payment_branch IS DISTINCT FROM invoice_branch THEN
    RAISE EXCEPTION 'payment allocation crosses branches';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "payment_allocations_branch_guard" ON "payment_allocations";
CREATE TRIGGER "payment_allocations_branch_guard"
  BEFORE INSERT OR UPDATE ON "payment_allocations"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_payment_allocation_branch"();

CREATE OR REPLACE FUNCTION "adcms_guard_reservation_fee_application_branch"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  fee_branch uuid;
  invoice_branch uuid;
BEGIN
  SELECT "branch_id" INTO fee_branch FROM "reservation_fees" WHERE "id" = NEW."reservation_fee_id";
  SELECT "branch_id" INTO invoice_branch FROM "invoices" WHERE "id" = NEW."invoice_id";
  IF fee_branch IS DISTINCT FROM invoice_branch THEN
    RAISE EXCEPTION 'reservation fee application crosses branches';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "reservation_fee_applications_branch_guard" ON "reservation_fee_applications";
CREATE TRIGGER "reservation_fee_applications_branch_guard"
  BEFORE INSERT OR UPDATE ON "reservation_fee_applications"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_reservation_fee_application_branch"();

CREATE OR REPLACE FUNCTION "adcms_guard_hmo_settlement_allocation_branch"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  settlement_branch uuid;
  claim_branch uuid;
BEGIN
  SELECT "branch_id" INTO settlement_branch FROM "hmo_settlements" WHERE "id" = NEW."settlement_id";
  SELECT "branch_id" INTO claim_branch FROM "hmo_claims" WHERE "id" = NEW."claim_id";
  IF settlement_branch IS DISTINCT FROM claim_branch THEN
    RAISE EXCEPTION 'HMO settlement allocation crosses branches';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "hmo_settlement_allocations_branch_guard" ON "hmo_settlement_allocations";
CREATE TRIGGER "hmo_settlement_allocations_branch_guard"
  BEFORE INSERT OR UPDATE ON "hmo_settlement_allocations"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_hmo_settlement_allocation_branch"();

CREATE OR REPLACE FUNCTION "adcms_guard_refund_branch"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  source_branch uuid;
BEGIN
  IF NEW."payment_id" IS NOT NULL THEN
    SELECT "branch_id" INTO source_branch FROM "payments" WHERE "id" = NEW."payment_id";
  ELSIF NEW."invoice_id" IS NOT NULL THEN
    SELECT "branch_id" INTO source_branch FROM "invoices" WHERE "id" = NEW."invoice_id";
  ELSE
    SELECT "branch_id" INTO source_branch FROM "reservation_fees" WHERE "id" = NEW."reservation_fee_id";
  END IF;
  IF source_branch IS DISTINCT FROM NEW."branch_id" THEN
    RAISE EXCEPTION 'refund source crosses branches';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "refunds_branch_guard" ON "refunds";
CREATE TRIGGER "refunds_branch_guard"
  BEFORE INSERT OR UPDATE ON "refunds"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_refund_branch"();

-- Posted refunds are immutable; corrections create a new record.
CREATE OR REPLACE FUNCTION "adcms_guard_posted_refund_immutable"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD."status" = 'POSTED' THEN
    RAISE EXCEPTION 'posted refunds are immutable';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "refunds_posted_immutable" ON "refunds";
CREATE TRIGGER "refunds_posted_immutable"
  BEFORE UPDATE ON "refunds"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_posted_refund_immutable"();

-- Invoice lines are editable only while the parent invoice is DRAFT.
CREATE OR REPLACE FUNCTION "adcms_guard_invoice_item_mutation"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF EXISTS (
      SELECT 1 FROM "invoices"
      WHERE "id" = OLD."invoice_id" AND "status" <> 'DRAFT'
    ) THEN
      RAISE EXCEPTION 'invoice items are immutable after issue';
    END IF;
    RETURN OLD;
  END IF;

  IF EXISTS (
    SELECT 1 FROM "invoices"
    WHERE "id" IN (OLD."invoice_id", NEW."invoice_id") AND "status" <> 'DRAFT'
  ) THEN
    RAISE EXCEPTION 'invoice items are immutable after issue';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "invoice_items_draft_only" ON "invoice_items";
CREATE TRIGGER "invoice_items_draft_only"
  BEFORE UPDATE OR DELETE ON "invoice_items"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_invoice_item_mutation"();
