-- Stage 2B re-authentication state for sensitive account/role/MFA operations.
ALTER TABLE "sessions" ADD COLUMN "reauth_at" TIMESTAMPTZ(6);
