-- Remaining database-side updated_at defaults for Stage 2A models.
ALTER TABLE "patients" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "patient_medical_histories" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "appointments" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "reservation_fees" ALTER COLUMN "updated_at" SET DEFAULT now();
