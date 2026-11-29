-- Stage 2A acceptance remediation: patient and HMO-provider consistency for
-- financial allocations.

CREATE OR REPLACE FUNCTION "adcms_guard_payment_allocation_patient"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  payment_patient uuid;
  invoice_patient uuid;
BEGIN
  SELECT "patient_id" INTO payment_patient FROM "payments" WHERE "id" = NEW."payment_id";
  SELECT "patient_id" INTO invoice_patient FROM "invoices" WHERE "id" = NEW."invoice_id";
  IF payment_patient IS DISTINCT FROM invoice_patient THEN
    RAISE EXCEPTION 'payment allocation crosses patients';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "payment_allocations_patient_guard" ON "payment_allocations";
CREATE TRIGGER "payment_allocations_patient_guard"
  BEFORE INSERT OR UPDATE ON "payment_allocations"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_payment_allocation_patient"();

CREATE OR REPLACE FUNCTION "adcms_guard_reservation_fee_application_patient"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  fee_patient uuid;
  invoice_patient uuid;
BEGIN
  SELECT a."patient_id" INTO fee_patient
  FROM "reservation_fees" f
  JOIN "appointments" a ON a."id" = f."appointment_id"
  WHERE f."id" = NEW."reservation_fee_id";
  SELECT "patient_id" INTO invoice_patient FROM "invoices" WHERE "id" = NEW."invoice_id";
  IF fee_patient IS DISTINCT FROM invoice_patient THEN
    RAISE EXCEPTION 'reservation fee application crosses patients';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "reservation_fee_applications_patient_guard" ON "reservation_fee_applications";
CREATE TRIGGER "reservation_fee_applications_patient_guard"
  BEFORE INSERT OR UPDATE ON "reservation_fee_applications"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_reservation_fee_application_patient"();

CREATE OR REPLACE FUNCTION "adcms_guard_hmo_claim_consistency"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  invoice_patient uuid;
  membership_patient uuid;
  membership_provider uuid;
  authorization_membership uuid;
BEGIN
  SELECT "patient_id" INTO invoice_patient FROM "invoices" WHERE "id" = NEW."invoice_id";
  SELECT "patient_id", "hmo_provider_id"
    INTO membership_patient, membership_provider
    FROM "patient_hmo_memberships" WHERE "id" = NEW."membership_id";

  IF invoice_patient IS DISTINCT FROM membership_patient THEN
    RAISE EXCEPTION 'HMO claim membership does not match invoice patient';
  END IF;

  IF NEW."authorization_id" IS NOT NULL THEN
    SELECT "membership_id" INTO authorization_membership
    FROM "hmo_authorizations" WHERE "id" = NEW."authorization_id";
    IF authorization_membership IS DISTINCT FROM NEW."membership_id" THEN
      RAISE EXCEPTION 'HMO authorization does not belong to claim membership';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "hmo_claims_consistency_guard" ON "hmo_claims";
CREATE TRIGGER "hmo_claims_consistency_guard"
  BEFORE INSERT OR UPDATE ON "hmo_claims"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_hmo_claim_consistency"();

CREATE OR REPLACE FUNCTION "adcms_guard_hmo_settlement_provider"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  settlement_provider uuid;
  claim_provider uuid;
BEGIN
  SELECT "hmo_provider_id" INTO settlement_provider
  FROM "hmo_settlements" WHERE "id" = NEW."settlement_id";
  SELECT m."hmo_provider_id" INTO claim_provider
  FROM "hmo_claims" c
  JOIN "patient_hmo_memberships" m ON m."id" = c."membership_id"
  WHERE c."id" = NEW."claim_id";

  IF settlement_provider IS DISTINCT FROM claim_provider THEN
    RAISE EXCEPTION 'HMO settlement provider does not match claim provider';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "hmo_settlement_allocations_provider_guard" ON "hmo_settlement_allocations";
CREATE TRIGGER "hmo_settlement_allocations_provider_guard"
  BEFORE INSERT OR UPDATE ON "hmo_settlement_allocations"
  FOR EACH ROW EXECUTE FUNCTION "adcms_guard_hmo_settlement_provider"();
