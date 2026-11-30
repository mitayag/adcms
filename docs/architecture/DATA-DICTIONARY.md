# ADCMS Data Dictionary — Stage 2A/2B

**Project:** ADCMS
**Implementation:** `packages/database/prisma/schema.prisma`
**Database:** PostgreSQL 17.12
**Status:** Implemented schema foundation (41 tables, 11 enums). Column-level detail is
also in `DATABASE-DESIGN.md`; this dictionary records the implemented ownership and
constraint summary.

---

## 1. Enumerations (11)

`AppointmentStatus`, `PaymentMethod`, `InvoiceStatus`, `PaymentStatus`, `RefundStatus`,
`ReservationFeeStatus`, `HmoClaimStatus`, `UnavailabilityType`, `AdjustmentType`,
`DocumentCategory`, `SettingScope`.

All monetary columns use `NUMERIC(14,2)`. All timestamps use `timestamptz(6)`; dates use
`date`; times use `time(6)`; JSON uses `jsonb`; binary secrets use `bytea`.

## 2. Tables (41)

| Model / table | Purpose | Branch ownership | Key constraints / indexes |
| --- | --- | --- | --- |
| `Branch` / `branches` | Clinic locations | Global parent | `code` unique; active index |
| `BranchOperatingHour` / `branch_operating_hours` | Weekly hours | Branch | unique `(branch, day)`; day/time checks |
| `BranchHoliday` / `branch_holidays` | Non-operating dates | Branch | unique `(branch, date)` |
| `User` / `users` | Staff accounts | Global | `email` unique; active index |
| `Role` / `roles` | Permission bundles | Global | `key` unique |
| `Permission` / `permissions` | Atomic permissions | Global | `key` unique |
| `UserRole` / `user_roles` | User↔role | Global | PK `(user, role)`; role index |
| `RolePermission` / `role_permissions` | Role↔permission | Global | PK `(role, permission)` |
| `UserBranch` / `user_branches` | Staff branch assignment | Branch | PK `(user, branch)`; one-primary partial unique |
| `Session` / `sessions` | Server-side sessions | Global | expiry checks; user index |
| `Patient` / `patients` | Central patient identity | Global, created branch | `patient_no` unique; name/DOB index |
| `PatientDocument` / `patient_documents` | Protected document metadata | Branch | `storage_key` unique; patient/branch/hash indexes |
| `PatientMedicalHistory` / `patient_medical_histories` | Sensitive medical notes | Global | one per patient (`patient_id` unique) |
| `Dentist` / `dentists` | Dentist profile | Global | `dentist_no` unique; optional `user_id` unique |
| `DentistBranch` / `dentist_branches` | Dentist↔branch | Branch | PK `(dentist, branch)`; one-primary partial unique |
| `DentistSchedule` / `dentist_schedules` | Weekly working hours | Branch | unique `(dentist, branch, day, effective_from)`; time/date checks |
| `DentistUnavailability` / `dentist_unavailability` | Breaks/leaves/blocks | Branch nullable | range index; end>start |
| `ServiceCategory` / `service_categories` | Clinic categories | Global | `key` unique |
| `Service` / `services` | Dental service catalog | Global | `code` unique; duration>0; fee>=0 |
| `BranchServicePrice` / `branch_service_prices` | Branch price/availability | Branch | unique `(branch, service, effective_from)`; price/date checks |
| `DentistServiceEligibility` / `dentist_service_eligibility` | Dentist↔service | Global | PK `(dentist, service)` |
| `Appointment` / `appointments` | Reservation/appointment slot | Branch | `appointment_no` unique; end>start; dentist/branch FK; **GiST exclusion**; status index |
| `AppointmentStatusHistory` / `appointment_status_history` | Append-only status log | via appointment | appointment/time index |
| `AppointmentScheduleHistory` / `appointment_schedule_history` | Reschedule history | via appointment | previous/new dentist/branch FKs; append-only |
| `ReservationFee` / `reservation_fees` | Configurable deposit | Branch | `appointment_id` unique; amount>0; idempotency unique |
| `ReservationFeeApplication` / `reservation_fee_applications` | Single-use deposit application | via invoice | `reservation_fee_id` **unique**; amount>0 |
| `Invoice` / `invoices` | Itemized internal bill | Branch | `invoice_no` unique; money checks; balance equation; appointment/branch/patient composite FKs |
| `InvoiceItem` / `invoice_items` | Immutable line + price snapshot | via invoice | qty>0; line total equation; service index |
| `InvoiceAdjustment` / `invoice_adjustments` | Discounts/adjustments | via invoice | amount>0; approver |
| `Payment` / `payments` | Actual funds received (append-only) | Branch | `payment_no`/idempotency unique; amount>0; self reversal; app cannot UPDATE/DELETE |
| `PaymentAllocation` / `payment_allocations` | Payment→invoice allocation | via payment/invoice | unique `(payment, invoice)`; amount>0 |
| `Refund` / `refunds` | Full/partial refunds | Branch | `refund_no`/idempotency unique; amount>0; exactly one source; app cannot DELETE |
| `HmoProvider` / `hmo_providers` | HMO catalog | Global | `code` unique |
| `PatientHmoMembership` / `patient_hmo_memberships` | Patient HMO membership | Global | unique `(patient, provider, member_no)` |
| `HmoAuthorization` / `hmo_authorizations` | LOA/approval reference | Global | unique `(membership, loa)`; amount>=0 |
| `HmoClaim` / `hmo_claims` | HMO claim/receivable | Branch | `claim_no` unique; amounts >=0; covered+copay<=claimed; invoice branch FK |
| `HmoSettlement` / `hmo_settlements` | HMO cash settlement | Branch | `settlement_no`/idempotency unique; amount>0; app cannot UPDATE/DELETE |
| `HmoSettlementAllocation` / `hmo_settlement_allocations` | Settlement→claim | via provider/claim | unique `(settlement, claim)`; amount>0 |
| `AuditLog` / `audit_logs` | Append-only security/clinical/financial audit | Branch nullable | severity check; time/entity/actor indexes; app cannot UPDATE/DELETE |
| `SystemSetting` / `system_settings` | Configurable policy/settings | Global or branch | NULL-safe unique `(key, scope, branch)`; scope/branch check |
| `MfaRecoveryCode` / `mfa_recovery_codes` | Single-use hashed MFA recovery codes | Global (user) | unique `(user_id, code_hash)`; FK cascade; `used_at` one-time marker |

## 3. Global integrity controls

- 41 tables, 11 enums, 88 foreign keys, 43 check constraints, 42 primary keys (including
  `_prisma_migrations`), 153 indexes and 1 GiST exclusion constraint at the verified
  local baseline.
- Financial amounts use `NUMERIC(14,2)`; no floating-point money.
- `patients` is a global identity with `created_branch_id`; branch-owned children carry
  `branch_id`.
- Appointment overlap prevention:
  `EXCLUDE USING gist (dentist_id WITH =, tstzrange(start_at,end_at,'[)') WITH &&)`
  for active appointment statuses.
- Invoice branch/patient must match the source appointment; reservation fee, invoice and
  HMO claim branch ownership is constrained with composite FKs.
- One primary branch per user and per dentist (partial unique indexes).
- Audit and financial append-only posture is enforced by runtime privilege restrictions
  for `audit_logs`, `payments` and `hmo_settlements`; additional financial tables deny
  DELETE to the runtime role.
- `updated_at` has a database-side `now()` default in addition to Prisma `@updatedAt`.
- Case-insensitive uniqueness is enforced for `branches.code` and `users.email`; blank
  branch codes and emails are rejected.
- Cross-branch and cross-patient payment allocations, reservation-fee applications
  and HMO claims are rejected by database guards; HMO settlement allocations must
  match both claim branch and provider; refunds must match their source branch.

## 4. Sensitive data notes

- `patient_medical_histories.notes_encrypted` and `users.mfa_secret_enc` are `bytea`.
- `sessions.token_hash` stores only a SHA-256 hash of the opaque cookie token;
  `sessions.mfa_verified_at` records completed MFA for the session. Recovery-code
  hashes are stored in `mfa_recovery_codes`, never plaintext codes.
- `patient_documents` stores only metadata plus a protected storage key.
- No plaintext passwords are seeded; fixture rows use a clearly non-login placeholder.
- Audit summaries must not contain secrets or unnecessary PHI (enforced by later
  application code and review).
