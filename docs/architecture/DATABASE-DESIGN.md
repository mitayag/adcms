# Database Design

**Project:** ADCMS
**Database:** PostgreSQL 17.12
**ORM:** Prisma 7.10.1 (schema source of truth; migrations versioned)
**Status:** Stage 2A/2B schema foundation implemented: 41 tables, 11 enums, 7 migrations, runtime/migration roles, identity/MFA/session fields and audit. Business modules remain out of scope.
**Related:** `SYSTEM-ARCHITECTURE.md`, ADR-002, ADR-006, ADR-007, `../security/DATA-CLASSIFICATION.md`

---

## Stage 2A implementation summary

- Schema: `packages/database/prisma/schema.prisma` (41 models, 11 enums).
- Migrations: `20261129000100_init`, `20261129000200_updated_at_defaults`,
  `20261129000300_updated_at_defaults_remaining`, `20261129000400_stage2a_integrity_guards`,
  `20261129000500_stage2a_cross_entity_guards`, `20261129000600_stage2b_identity_audit`,
  `20261129000700_stage2b_reauth`.
- Integrity controls: appointment GiST exclusion, composite branch FKs, financial
  checks, primary-branch partial uniques, NULL-safe setting uniqueness, case-insensitive
  identity keys, cross-branch financial guards, posted-refund and invoice-line guards.
- Roles: `adcms_app` (runtime DML; append-only restrictions) and `adcms_migrator`
  (DDL); local superuser only for bootstrap.
- Evidence: `../evidence/stage-2a/`; tests: `scripts/test-database.sh` (48 passing).
- Operational details: `../development/DATABASE-MIGRATIONS.md`,
  `../development/DATABASE-SEEDING.md`, `../security/DATABASE-SECURITY.md`.

---

## 1. Design principles

1. **PostgreSQL is the system of record** and the last line of defense for critical
   invariants (double booking, financial bounds, referential integrity).
2. **Money** is `NUMERIC(14,2)`, handled as `Decimal`/decimal strings; never floats.
3. **Time** is stored `timestamptz` (UTC); clinic policy/display use `Asia/Manila`;
   scheduling uses half-open ranges `[start, end)`.
4. **Branch is an authorization dimension**, so branch-owned rows carry `branch_id`.
5. **Append-only financial and audit records**: posted payments, refunds, settlements
   and audit entries are never silently mutated; corrections are new linked records.
6. **Idempotency** via unique idempotency keys on externally-triggered writes.
7. **Historical snapshots**: invoice lines snapshot service description and price so
   catalog changes never rewrite history.
8. **No hard deletion** of patients or financial records through ordinary operations;
   archival/retention applies.
9. **Synthetic data only** in development, seeds and tests.

### Conventions

| Concern | Convention |
| --- | --- |
| Keys | `uuid` primary keys (`gen_random_uuid()`), except join tables with composite PKs |
| Naming | `snake_case`; tables plural; FKs `<entity>_id` |
| Timestamps | `created_at`/`updated_at timestamptz NOT NULL DEFAULT now()` |
| Soft archival | `archived_at timestamptz NULL` (no ordinary hard delete) |
| Enums | PostgreSQL `ENUM` types (evolution via additive migration) |
| Money | `NUMERIC(14,2)`; `currency char(3) NOT NULL DEFAULT 'PHP'` |
| Idempotency | `idempotency_key text UNIQUE` on applicable tables |
| Sensitive fields | Application-level field encryption for narrative medical data; see §9 |

---

## 2. Entity-relationship overview

```mermaid
erDiagram
    BRANCHES ||--o{ BRANCH_OPERATING_HOURS : has
    BRANCHES ||--o{ BRANCH_HOLIDAYS : has
    USERS ||--o{ USER_ROLES : holds
    ROLES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : in
    USERS ||--o{ USER_BRANCHES : works_in
    BRANCHES ||--o{ USER_BRANCHES : staffed_by
    USERS ||--o{ SESSIONS : has
    USERS ||--o| DENTISTS : profile
    PATIENTS ||--o{ PATIENT_DOCUMENTS : owns
    PATIENTS ||--o| PATIENT_MEDICAL_HISTORIES : has
    PATIENTS ||--o{ APPOINTMENTS : books
    PATIENTS ||--o{ INVOICES : billed
    DENTISTS ||--o{ DENTIST_BRANCHES : assigned
    BRANCHES ||--o{ DENTIST_BRANCHES : hosts
    DENTISTS ||--o{ DENTIST_SCHEDULES : works
    DENTISTS ||--o{ DENTIST_UNAVAILABILITY : blocks
    DENTISTS ||--o{ DENTIST_SERVICE_ELIGIBILITY : eligible
    SERVICE_CATEGORIES ||--o{ SERVICES : groups
    SERVICES ||--o{ BRANCH_SERVICE_PRICES : priced
    BRANCHES ||--o{ BRANCH_SERVICE_PRICES : overrides
    BRANCHES ||--o{ APPOINTMENTS : hosts
    DENTISTS ||--o{ APPOINTMENTS : attends
    SERVICES ||--o{ APPOINTMENTS : for
    APPOINTMENTS ||--o{ APPOINTMENT_STATUS_HISTORY : logs
    APPOINTMENTS ||--o{ APPOINTMENT_SCHEDULE_HISTORY : reschedules
    APPOINTMENTS ||--o| RESERVATION_FEES : deposit
    RESERVATION_FEES ||--o| RESERVATION_FEE_APPLICATIONS : applied_once
    INVOICES ||--o{ INVOICE_ITEMS : contains
    INVOICES ||--o{ INVOICE_ADJUSTMENTS : adjusts
    INVOICES ||--o{ PAYMENT_ALLOCATIONS : paid_by
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    PAYMENTS ||--o{ REFUNDS : refunded_by
    INVOICES ||--o{ HMO_CLAIMS : claimed
    HMO_PROVIDERS ||--o{ PATIENT_HMO_MEMBERSHIPS : covers
    PATIENTS ||--o{ PATIENT_HMO_MEMBERSHIPS : member
    PATIENT_HMO_MEMBERSHIPS ||--o{ HMO_AUTHORIZATIONS : authorizes
    HMO_AUTHORIZATIONS ||--o{ HMO_CLAIMS : supports
    HMO_PROVIDERS ||--o{ HMO_SETTLEMENTS : settles
    HMO_CLAIMS ||--o{ HMO_SETTLEMENT_ALLOCATIONS : allocated
    HMO_SETTLEMENTS ||--o{ HMO_SETTLEMENT_ALLOCATIONS : allocates
    USERS ||--o{ AUDIT_LOGS : acts
    BRANCHES ||--o{ SYSTEM_SETTINGS : scopes
```

---

## 3. Enum types

| Enum | Values |
| --- | --- |
| `appointment_status` | `PENDING_PAYMENT`, `PENDING_CONFIRMATION`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `REJECTED`, `NO_SHOW`, `EXPIRED` |
| `payment_method` | `CASH`, `CREDIT_CARD`, `DEBIT_CARD`, `HMO`, `E_WALLET` (proposed), `BANK_TRANSFER` (proposed) |
| `invoice_status` | `DRAFT`, `ISSUED`, `PARTIALLY_PAID`, `PAID`, `VOID` |
| `payment_status` | `POSTED`, `REVERSED` |
| `refund_status` | `REQUESTED`, `APPROVED`, `REJECTED`, `POSTED` |
| `reservation_fee_status` | `PENDING`, `PAID`, `APPLIED`, `PARTIALLY_REFUNDED`, `REFUNDED`, `FORFEITED`, `EXPIRED` |
| `hmo_claim_status` | `DRAFT`, `SUBMITTED`, `PARTIALLY_SETTLED`, `SETTLED`, `REJECTED`, `DISPUTED` |
| `unavailability_type` | `BREAK`, `LEAVE`, `BLOCK` |
| `adjustment_type` | `DISCOUNT`, `ADJUSTMENT` |
| `document_category` | `ID`, `CONSENT`, `HMO`, `CLINICAL`, `OTHER` |
| `setting_scope` | `GLOBAL`, `BRANCH` |

---

## 4. Table specifications

Legend for **Class**: P=Public, I=Internal, C=Confidential, S=Sensitive (PHI/PII).

### 4.1 `branches`
- **Purpose:** Clinic locations; authorization and reporting boundary.
- **Columns:** `id uuid PK`; `code text NOT NULL`; `name text NOT NULL`; `address text`; `contact_phone text`; `contact_email text`; `timezone text NOT NULL DEFAULT 'Asia/Manila'`; `is_active boolean NOT NULL DEFAULT true`; `archived_at timestamptz`; `created_at`, `updated_at timestamptz`.
- **PK:** `id`. **FK:** none.
- **Unique:** `code` (case-insensitive via `citext` or lower index).
- **Checks:** `length(trim(code)) > 0`.
- **Indexes:** `(is_active)`, `lower(code)`.
- **Relationships:** 1→N hours, holidays, user_branches, dentist_branches, appointments, invoices, payments, claims.
- **Lifecycle:** Deactivate, never hard-delete; archival only. Deactivation blocks new work but preserves history.
- **Audit:** create/update/deactivate audited.
- **Class:** I.

### 4.2 `branch_operating_hours`
- **Purpose:** Weekly opening hours used in availability.
- **Columns:** `id uuid PK`; `branch_id uuid FK→branches`; `day_of_week smallint NOT NULL`; `opens_at time NOT NULL`; `closes_at time NOT NULL`; `is_closed boolean NOT NULL DEFAULT false`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** `branch_id` ON DELETE RESTRICT.
- **Unique:** `(branch_id, day_of_week)`.
- **Checks:** `day_of_week BETWEEN 0 AND 6`; `closes_at > opens_at` when not closed.
- **Indexes:** `(branch_id, day_of_week)`.
- **Lifecycle:** Replace as configuration; historical availability snapshots are not stored here.
- **Audit:** configuration changes audited. **Class:** I.

### 4.3 `branch_holidays`
- **Purpose:** Non-operating dates per branch.
- **Columns:** `id uuid PK`; `branch_id uuid FK`; `holiday_date date NOT NULL`; `name text NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** branch.
- **Unique:** `(branch_id, holiday_date)`.
- **Checks:** none beyond NOT NULL.
- **Indexes:** `(branch_id, holiday_date)`.
- **Lifecycle:** Add/remove configuration; audited. **Class:** I.

### 4.4 `users`
- **Purpose:** Staff accounts and authentication state.
- **Columns:** `id uuid PK`; `email citext NOT NULL`; `password_hash text NOT NULL`; `display_name text NOT NULL`; `is_active boolean NOT NULL DEFAULT true`; `mfa_enabled boolean NOT NULL DEFAULT false`; `mfa_secret_enc bytea`; `failed_login_count integer NOT NULL DEFAULT 0`; `locked_until timestamptz`; `last_login_at timestamptz`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** none (dentist profile holds FK to user).
- **Unique:** `email`.
- **Checks:** `failed_login_count >= 0`.
- **Indexes:** `(is_active)`, `email`.
- **Lifecycle:** Deactivate, never delete (audit references actors). Password reset audited.
- **Audit:** account lifecycle and authentication events audited (no credential values).
- **Class:** C (auth secrets S — never log).

### 4.5 `roles`
- **Purpose:** Named permission bundles.
- **Columns:** `id uuid PK`; `key text NOT NULL`; `name text NOT NULL`; `description text`; `is_system boolean NOT NULL DEFAULT false`; `created_at`, `updated_at`.
- **PK:** `id`. **Unique:** `key`. **Checks:** none. **Indexes:** `key`.
- **Lifecycle:** System roles cannot be deleted; changes audited. **Class:** I.

### 4.6 `permissions`
- **Purpose:** Atomic authorization keys (e.g., `patient.read`, `payment.refund`).
- **Columns:** `id uuid PK`; `key text NOT NULL`; `description text`; `created_at`.
- **PK:** `id`. **Unique:** `key`. **Indexes:** `key`.
- **Lifecycle:** Seeded/managed; deletions only when unused. **Class:** I.

### 4.7 `user_roles`
- **Purpose:** Many-to-many user↔role.
- **Columns:** `user_id uuid FK→users`; `role_id uuid FK→roles`; `created_at`.
- **PK:** `(user_id, role_id)`. **FK:** both ON DELETE CASCADE (assignment is not a financial record).
- **Unique:** PK covers it. **Checks:** none. **Indexes:** `(role_id)`.
- **Lifecycle:** Assign/revoke audited. **Class:** I.

### 4.8 `role_permissions`
- **Purpose:** Many-to-many role↔permission.
- **Columns:** `role_id uuid FK`; `permission_id uuid FK`; `created_at`.
- **PK:** `(role_id, permission_id)`. **FK:** CASCADE.
- **Indexes:** `(permission_id)`. **Lifecycle:** Audited. **Class:** I.

### 4.9 `user_branches`
- **Purpose:** Branch assignments and primary branch.
- **Columns:** `user_id uuid FK`; `branch_id uuid FK`; `is_primary boolean NOT NULL DEFAULT false`; `created_at`.
- **PK:** `(user_id, branch_id)`. **FK:** user CASCADE, branch RESTRICT.
- **Unique:** partial unique `(user_id) WHERE is_primary` (one primary branch).
- **Indexes:** `(branch_id)`. **Lifecycle:** Audited. **Class:** I.

### 4.10 `sessions`
- **Purpose:** Server-side session store.
- **Columns:** `id uuid PK` (or hash of opaque token); `user_id uuid FK`; `created_at`, `last_seen_at`, `idle_expires_at`, `absolute_expires_at timestamptz NOT NULL`; `revoked_at timestamptz`; `ip inet`; `user_agent text`.
- **PK:** `id`. **FK:** user CASCADE on delete.
- **Checks:** `absolute_expires_at > created_at`; `idle_expires_at > created_at`.
- **Indexes:** `(user_id)`, `(absolute_expires_at)`.
- **Lifecycle:** Expired/revoked sessions purged by worker; logout revokes.
- **Audit:** session creation/revocation audited (no token values). **Class:** S (session secret).

### 4.11 `patients`
- **Purpose:** Centralized patient identity shared across authorized branches.
- **Columns:** `id uuid PK`; `patient_no text NOT NULL` (immutable, system-generated); `first_name`, `middle_name`, `last_name text NOT NULL`; `suffix text`; `birth_date date`; `sex text`; `contact_phone text`; `email text`; `address text`; `civil_status text`; `created_branch_id uuid FK→branches`; `is_archived boolean NOT NULL DEFAULT false`; `archived_at timestamptz`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** `created_branch_id` RESTRICT.
- **Unique:** `patient_no`; optional `(lower(email))` only if operationally required (not enforced by default).
- **Checks:** `sex IN ('MALE','FEMALE','OTHER','UNSPECIFIED')` or nullable; `birth_date <= current_date`.
- **Indexes:** `patient_no`; trigram/GIN indexes on name fields for search; `(last_name, first_name, birth_date)` for duplicate detection.
- **Relationships:** 1→N documents, medical history (1→1), appointments, invoices, memberships.
- **Lifecycle:** No ordinary delete; archive only. Identifier immutable. Duplicate merge is authorized and audited (no auto-merge).
- **Audit:** every read/change audited (FR-016, NFR-007). **Class:** S.

### 4.12 `patient_documents`
- **Purpose:** Metadata for protected patient documents.
- **Columns:** `id uuid PK`; `patient_id uuid FK`; `branch_id uuid FK`; `uploaded_by uuid FK→users`; `category document_category`; `file_name text NOT NULL`; `storage_key text NOT NULL`; `mime_type text NOT NULL`; `size_bytes bigint NOT NULL`; `sha256 text NOT NULL`; `created_at`; `archived_at timestamptz`.
- **PK:** `id`. **FK:** patient RESTRICT, branch RESTRICT, user RESTRICT.
- **Unique:** `storage_key`.
- **Checks:** `size_bytes > 0`.
- **Indexes:** `(patient_id)`, `(branch_id)`, `(sha256)`.
- **Lifecycle:** Archive, not hard-delete; file content lives in protected storage.
- **Audit:** upload/download/access audited. **Class:** S.

### 4.13 `patient_medical_histories`
- **Purpose:** Structured/notes medical history (minimal; not EDR/charting).
- **Columns:** `id uuid PK`; `patient_id uuid FK UNIQUE`; `allergies text`; `conditions text`; `medications text`; `notes_encrypted bytea`; `recorded_by uuid FK→users`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** patient RESTRICT, user RESTRICT.
- **Unique:** `patient_id` (one active history record).
- **Indexes:** `patient_id`. **Lifecycle:** Update with audit; archived with patient.
- **Audit:** access/change audited; narrative fields encrypted at application level.
- **Class:** S.

### 4.14 `dentists`
- **Purpose:** Dentist profile, optional link to a user account.
- **Columns:** `id uuid PK`; `dentist_no text NOT NULL`; `user_id uuid FK→users NULL UNIQUE`; `first_name`, `last_name text NOT NULL`; `license_no text`; `bio text`; `is_active boolean NOT NULL DEFAULT true`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** user SET NULL/RESTRICT.
- **Unique:** `dentist_no`; `user_id` (one profile per account).
- **Indexes:** `(is_active)`, `dentist_no`. **Lifecycle:** Deactivate; retain history.
- **Audit:** profile changes audited. **Class:** I (license no C).

### 4.15 `dentist_branches`
- **Purpose:** Dentist↔branch assignments.
- **Columns:** `dentist_id uuid FK`; `branch_id uuid FK`; `is_primary boolean NOT NULL DEFAULT false`; `created_at`.
- **PK:** `(dentist_id, branch_id)`. **FK:** both RESTRICT.
- **Unique:** partial `(dentist_id) WHERE is_primary`.
- **Indexes:** `(branch_id)`. **Lifecycle:** Audited. **Class:** I.

### 4.16 `dentist_schedules`
- **Purpose:** Recurring weekly working hours per dentist/branch.
- **Columns:** `id uuid PK`; `dentist_id uuid FK`; `branch_id uuid FK`; `day_of_week smallint NOT NULL`; `start_time time NOT NULL`; `end_time time NOT NULL`; `effective_from date NOT NULL`; `effective_to date`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** dentist RESTRICT, branch RESTRICT.
- **Unique:** `(dentist_id, branch_id, day_of_week, effective_from)`.
- **Checks:** `day_of_week BETWEEN 0 AND 6`; `end_time > start_time`; `effective_to IS NULL OR effective_to >= effective_from`.
- **Indexes:** `(dentist_id, day_of_week)`.
- **Lifecycle:** Versioned by effective dates; no destructive edit of past schedules.
- **Audit:** changes audited. **Class:** I.

### 4.17 `dentist_unavailability`
- **Purpose:** Breaks, leaves and blocked periods.
- **Columns:** `id uuid PK`; `dentist_id uuid FK`; `branch_id uuid FK NULL` (NULL = all branches); `type unavailability_type NOT NULL`; `start_at timestamptz NOT NULL`; `end_at timestamptz NOT NULL`; `reason text`; `approved_by uuid FK→users`; `created_at`.
- **PK:** `id`. **FK:** dentist RESTRICT, branch RESTRICT, user SET NULL.
- **Checks:** `end_at > start_at`.
- **Indexes:** `(dentist_id, start_at, end_at)`; GiST on `tstzrange(start_at,end_at)`.
- **Lifecycle:** Append + cancel; do not silently edit historical blocks.
- **Audit:** audited. **Class:** I.

### 4.18 `service_categories`
- **Purpose:** Clinic-provided categories.
- **Columns:** `id uuid PK`; `key text NOT NULL`; `name text NOT NULL`; `sort_order integer NOT NULL DEFAULT 0`; `is_active boolean NOT NULL DEFAULT true`; `created_at`.
- **PK:** `id`. **Unique:** `key`. **Indexes:** `(sort_order)`.
- **Seed categories:** General Dentistry, Cosmetic Dentistry, Orthodontics, TMJ Disorder, Craniofacial Pain, Oral Surgery.
- **Lifecycle:** Managed; deactivate not delete. **Class:** P.

### 4.19 `services`
- **Purpose:** Dental service catalog with default duration/fee.
- **Columns:** `id uuid PK`; `code text NOT NULL`; `name text NOT NULL`; `category_id uuid FK`; `description text`; `default_duration_min integer NOT NULL DEFAULT 60`; `default_reservation_fee numeric(14,2) NOT NULL DEFAULT 0`; `is_active boolean NOT NULL DEFAULT true`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** category RESTRICT.
- **Unique:** `code`.
- **Checks:** `default_duration_min > 0`; `default_reservation_fee >= 0`.
- **Indexes:** `(category_id)`, `(is_active)`.
- **Lifecycle:** Deactivate; historical invoices keep snapshots.
- **Audit:** changes audited. **Class:** P.

### 4.20 `branch_service_prices`
- **Purpose:** Branch-specific price overrides and availability windows.
- **Columns:** `id uuid PK`; `branch_id uuid FK`; `service_id uuid FK`; `price numeric(14,2) NOT NULL`; `reservation_fee_override numeric(14,2)`; `is_available boolean NOT NULL DEFAULT true`; `effective_from date NOT NULL`; `effective_to date`; `created_at`.
- **PK:** `id`. **FK:** branch RESTRICT, service RESTRICT.
- **Unique:** `(branch_id, service_id, effective_from)`.
- **Checks:** `price >= 0`; `reservation_fee_override IS NULL OR reservation_fee_override >= 0`; effective dates valid.
- **Indexes:** `(branch_id, service_id)`.
- **Lifecycle:** Versioned via effective dates; historical price snapshots live on invoices.
- **Audit:** audited. **Class:** I.

### 4.21 `dentist_service_eligibility`
- **Purpose:** Which dentists may perform which services.
- **Columns:** `dentist_id uuid FK`; `service_id uuid FK`; `created_at`.
- **PK:** `(dentist_id, service_id)`. **FK:** CASCADE.
- **Indexes:** `(service_id)`. **Lifecycle:** audited. **Class:** I.

### 4.22 `appointments`
- **Purpose:** Core appointment/reservation record, status and slot.
- **Columns:** `id uuid PK`; `appointment_no text NOT NULL`; `patient_id uuid FK`; `branch_id uuid FK`; `dentist_id uuid FK`; `service_id uuid FK`; `start_at timestamptz NOT NULL`; `end_at timestamptz NOT NULL`; `status appointment_status NOT NULL`; `source text NOT NULL DEFAULT 'STAFF'`; `created_by uuid FK→users`; `cancellation_reason text`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** patient RESTRICT, branch RESTRICT, dentist RESTRICT, service RESTRICT, user RESTRICT.
- **Unique:** `appointment_no`.
- **Checks:** `end_at > start_at`; status enum; `EXTRACT(EPOCH FROM (end_at-start_at))` is a positive multiple consistent with service (enforced in service layer).
- **Exclusion constraint:** see §7.1.
- **Indexes:** `(dentist_id, start_at)`; `(branch_id, start_at)`; `(patient_id, start_at)`; `(status)`.
- **Relationships:** 1→N status history, schedule history; 1→0/1 reservation fee; invoices may reference source appointment.
- **Lifecycle:** Status machine per `BUSINESS-RULES.md` §3; terminal states preserved; reschedule writes history; expiry releases the slot by moving to `EXPIRED`.
- **Audit:** every transition audited. **Class:** S.

### 4.23 `appointment_status_history`
- **Purpose:** Append-only status transition log.
- **Columns:** `id uuid PK`; `appointment_id uuid FK`; `from_status appointment_status`; `to_status appointment_status NOT NULL`; `changed_by uuid FK→users`; `reason text`; `changed_at timestamptz NOT NULL DEFAULT now()`.
- **PK:** `id`. **FK:** appointment RESTRICT, user RESTRICT.
- **Indexes:** `(appointment_id, changed_at)`.
- **Lifecycle:** Append-only; no update/delete. **Audit:** is audit. **Class:** S.

### 4.24 `appointment_schedule_history`
- **Purpose:** Preserve original schedule on reschedule/reassignment.
- **Columns:** `id uuid PK`; `appointment_id uuid FK`; `previous_dentist_id uuid FK`; `previous_branch_id uuid FK`; `previous_start_at`, `previous_end_at timestamptz NOT NULL`; `new_dentist_id uuid FK`; `new_branch_id uuid FK`; `new_start_at`, `new_end_at timestamptz NOT NULL`; `reason text`; `changed_by uuid FK→users`; `changed_at timestamptz`.
- **PK:** `id`. **FK:** all RESTRICT.
- **Checks:** `previous_end_at > previous_start_at`; `new_end_at > new_start_at`.
- **Indexes:** `(appointment_id, changed_at)`.
- **Lifecycle:** Append-only. **Audit:** is audit. **Class:** S.

### 4.25 `reservation_fees`
- **Purpose:** Deposit recorded against an appointment.
- **Columns:** `id uuid PK`; `appointment_id uuid FK`; `branch_id uuid FK`; `amount numeric(14,2) NOT NULL`; `currency char(3) NOT NULL DEFAULT 'PHP'`; `status reservation_fee_status NOT NULL DEFAULT 'PENDING'`; `payment_reference text`; `paid_at timestamptz`; `recorded_by uuid FK→users`; `idempotency_key text`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** appointment RESTRICT, branch RESTRICT, user RESTRICT.
- **Unique:** `appointment_id` (one active deposit); `idempotency_key` (where not null).
- **Checks:** `amount > 0`.
- **Indexes:** `(appointment_id)`, `(status)`.
- **Lifecycle:** Never deleted; transitions PENDING→PAID→APPLIED/REFUNDED/…; expiration does not silently change paid fees.
- **Audit:** every change audited. **Class:** C.

### 4.26 `invoices`
- **Purpose:** Internal itemized bill.
- **Columns:** `id uuid PK`; `invoice_no text NOT NULL`; `patient_id uuid FK`; `branch_id uuid FK`; `source_appointment_id uuid FK NULL`; `status invoice_status NOT NULL DEFAULT 'DRAFT'`; `currency char(3) NOT NULL DEFAULT 'PHP'`; `subtotal numeric(14,2) NOT NULL DEFAULT 0`; `discount_total numeric(14,2) NOT NULL DEFAULT 0`; `adjustment_total numeric(14,2) NOT NULL DEFAULT 0`; `total numeric(14,2) NOT NULL DEFAULT 0`; `amount_paid numeric(14,2) NOT NULL DEFAULT 0`; `balance_due numeric(14,2) NOT NULL DEFAULT 0`; `issued_at timestamptz`; `created_by uuid FK→users`; `idempotency_key text`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** patient RESTRICT, branch RESTRICT, appointment SET NULL, user RESTRICT.
- **Unique:** `invoice_no`; `idempotency_key` (where not null).
- **Checks:** all money `>= 0`; `balance_due = total - amount_paid` (enforced by trigger/service).
- **Indexes:** `(patient_id)`, `(branch_id, issued_at)`, `(status)`.
- **Lifecycle:** DRAFT editable; ISSUED is the posting point; VOID via authorized action; never hard-delete.
- **Audit:** issue/void/adjust audited. **Class:** C.

### 4.27 `invoice_items`
- **Purpose:** Immutable line items with price snapshot.
- **Columns:** `id uuid PK`; `invoice_id uuid FK`; `service_id uuid FK`; `service_code_snapshot text NOT NULL`; `description_snapshot text NOT NULL`; `unit_price numeric(14,2) NOT NULL`; `quantity integer NOT NULL DEFAULT 1`; `discount_amount numeric(14,2) NOT NULL DEFAULT 0`; `line_total numeric(14,2) NOT NULL`; `price_snapshot jsonb`; `created_at`.
- **PK:** `id`. **FK:** invoice CASCADE, service RESTRICT.
- **Checks:** `quantity > 0`; prices `>= 0`; `line_total = unit_price*quantity - discount_amount`.
- **Indexes:** `(invoice_id)`, `(service_id)`.
- **Lifecycle:** Immutable after issue; corrections via adjustment/credit. **Class:** C.

### 4.28 `invoice_adjustments`
- **Purpose:** Authorized discounts/adjustments.
- **Columns:** `id uuid PK`; `invoice_id uuid FK`; `type adjustment_type NOT NULL`; `amount numeric(14,2) NOT NULL`; `reason text NOT NULL`; `approved_by uuid FK→users`; `created_at`.
- **PK:** `id`. **FK:** invoice CASCADE, user RESTRICT.
- **Checks:** `amount > 0`.
- **Indexes:** `(invoice_id)`. **Lifecycle:** Immutable; correction via reversal record. **Class:** C.

### 4.29 `payments`
- **Purpose:** Actual receipt of funds (append-only ledger).
- **Columns:** `id uuid PK`; `payment_no text NOT NULL`; `branch_id uuid FK`; `patient_id uuid FK`; `method payment_method NOT NULL`; `amount numeric(14,2) NOT NULL`; `currency char(3) NOT NULL DEFAULT 'PHP'`; `status payment_status NOT NULL DEFAULT 'POSTED'`; `received_by uuid FK→users`; `received_at timestamptz NOT NULL DEFAULT now()`; `reference_no text`; `metadata jsonb`; `reversal_of_payment_id uuid FK→payments NULL`; `idempotency_key text NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** branch RESTRICT, patient RESTRICT, user RESTRICT, self RESTRICT.
- **Unique:** `payment_no`; `idempotency_key`.
- **Checks:** `amount > 0`; no full card data in `metadata` (application-enforced; documented).
- **Indexes:** `(branch_id, received_at)`, `(patient_id)`, `(status)`.
- **Lifecycle:** Append-only; no update/delete; reversal creates a linked record and flips original to `REVERSED` via controlled operation only.
- **Audit:** all posts/reversals audited. **Class:** C.

### 4.30 `payment_allocations`
- **Purpose:** Link payments to invoices with amounts.
- **Columns:** `id uuid PK`; `payment_id uuid FK`; `invoice_id uuid FK`; `amount numeric(14,2) NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** payment RESTRICT, invoice RESTRICT.
- **Unique:** `(payment_id, invoice_id)`.
- **Checks:** `amount > 0`.
- **Indexes:** `(invoice_id)`, `(payment_id)`.
- **Lifecycle:** Append-only; sum per invoice ≤ total; enforced in transaction + trigger.
- **Audit:** via payment audit. **Class:** C.

### 4.31 `refunds`
- **Purpose:** Full/partial refunds against payments or reservation fees.
- **Columns:** `id uuid PK`; `refund_no text NOT NULL`; `branch_id uuid FK`; `payment_id uuid FK NULL`; `invoice_id uuid FK NULL`; `reservation_fee_id uuid FK NULL`; `amount numeric(14,2) NOT NULL`; `reason text NOT NULL`; `status refund_status NOT NULL DEFAULT 'REQUESTED'`; `requested_by uuid FK→users`; `approved_by uuid FK→users`; `approved_at`, `posted_at timestamptz`; `idempotency_key text NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** branch/patient-linked entities RESTRICT, users RESTRICT.
- **Unique:** `refund_no`; `idempotency_key`.
- **Checks:** `amount > 0`; exactly one source among payment/invoice/reservation_fee (CHECK); if posted, `approved_by IS NOT NULL`.
- **Indexes:** `(branch_id, posted_at)`, `(payment_id)`, `(reservation_fee_id)`, `(status)`.
- **Lifecycle:** REQUESTED→APPROVED→POSTED or REJECTED; posted refunds immutable; corrections via new records.
- **Audit:** request/approval/post audited. **Class:** C.

### 4.32 `hmo_providers`
- **Purpose:** Accredited HMO provider catalog.
- **Columns:** `id uuid PK`; `code text NOT NULL`; `name text NOT NULL`; `contact_info text`; `is_active boolean NOT NULL DEFAULT true`; `created_at`, `updated_at`.
- **PK:** `id`. **Unique:** `code`. **Indexes:** `(is_active)`. **Lifecycle:** Deactivate. **Class:** P.

### 4.33 `patient_hmo_memberships`
- **Purpose:** Patient↔HMO membership and verification.
- **Columns:** `id uuid PK`; `patient_id uuid FK`; `hmo_provider_id uuid FK`; `member_no text NOT NULL`; `plan text`; `valid_from date`; `valid_to date`; `verification_status text NOT NULL DEFAULT 'UNVERIFIED'`; `verified_by uuid FK→users`; `verified_at timestamptz`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** patient RESTRICT, provider RESTRICT, user SET NULL.
- **Unique:** `(patient_id, hmo_provider_id, member_no)`.
- **Checks:** `valid_to IS NULL OR valid_to >= valid_from`.
- **Indexes:** `(patient_id)`, `(hmo_provider_id)`. **Lifecycle:** Update verification; never delete. **Class:** S.

### 4.34 `hmo_authorizations`
- **Purpose:** LOA/approval references and approved amounts.
- **Columns:** `id uuid PK`; `membership_id uuid FK`; `loa_no text NOT NULL`; `approved_amount numeric(14,2)`; `valid_from date`; `valid_to date`; `status text NOT NULL DEFAULT 'ACTIVE'`; `document_ref text`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** membership RESTRICT.
- **Unique:** `(membership_id, loa_no)`.
- **Checks:** `approved_amount IS NULL OR approved_amount >= 0`; date validity.
- **Indexes:** `(membership_id)`, `(status)`. **Lifecycle:** Expire; never delete. **Class:** S.

### 4.35 `hmo_claims`
- **Purpose:** Claim against an invoice for HMO coverage.
- **Columns:** `id uuid PK`; `claim_no text NOT NULL`; `invoice_id uuid FK`; `membership_id uuid FK`; `authorization_id uuid FK NULL`; `branch_id uuid FK`; `claimed_amount numeric(14,2) NOT NULL`; `covered_amount numeric(14,2) NOT NULL DEFAULT 0`; `patient_copay numeric(14,2) NOT NULL DEFAULT 0`; `status hmo_claim_status NOT NULL DEFAULT 'DRAFT'`; `submitted_at timestamptz`; `created_at`, `updated_at`.
- **PK:** `id`. **FK:** invoice RESTRICT, membership RESTRICT, authorization SET NULL, branch RESTRICT.
- **Unique:** `claim_no`.
- **Checks:** amounts `>= 0`; `covered_amount + patient_copay <= claimed_amount` (or `= claimed_amount`, policy).
- **Indexes:** `(branch_id, status)`, `(invoice_id)`, `(membership_id)`.
- **Lifecycle:** DRAFT→SUBMITTED→PARTIALLY_SETTLED→SETTLED / REJECTED / DISPUTED. Rejected claims do not auto-become patient debt.
- **Audit:** all transitions audited. **Class:** C.

### 4.36 `hmo_settlements`
- **Purpose:** Funds received from an HMO provider (append-only).
- **Columns:** `id uuid PK`; `settlement_no text NOT NULL`; `hmo_provider_id uuid FK`; `branch_id uuid FK`; `amount numeric(14,2) NOT NULL`; `currency char(3) NOT NULL DEFAULT 'PHP'`; `received_at timestamptz NOT NULL`; `reference_no text`; `status text NOT NULL DEFAULT 'POSTED'`; `idempotency_key text NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** provider RESTRICT, branch RESTRICT.
- **Unique:** `settlement_no`; `idempotency_key`.
- **Checks:** `amount > 0`.
- **Indexes:** `(hmo_provider_id, received_at)`, `(branch_id)`.
- **Lifecycle:** Append-only; reversal via linked record. **Class:** C.

### 4.37 `hmo_settlement_allocations` (supporting)
- **Purpose:** Allocate a settlement to one or more claims.
- **Columns:** `id uuid PK`; `settlement_id uuid FK`; `claim_id uuid FK`; `amount numeric(14,2) NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** settlement RESTRICT, claim RESTRICT.
- **Unique:** `(settlement_id, claim_id)`.
- **Checks:** `amount > 0`.
- **Indexes:** `(claim_id)`. **Lifecycle:** Append-only; sum per claim ≤ covered amount. **Class:** C.

### 4.38 `reservation_fee_applications` (supporting)
- **Purpose:** Enforce single-use application of a deposit to an invoice.
- **Columns:** `id uuid PK`; `reservation_fee_id uuid FK UNIQUE`; `invoice_id uuid FK`; `amount numeric(14,2) NOT NULL`; `created_at`.
- **PK:** `id`. **FK:** reservation_fee RESTRICT, invoice RESTRICT.
- **Unique:** `reservation_fee_id` (the core double-application guard).
- **Checks:** `amount > 0`.
- **Indexes:** `(invoice_id)`. **Lifecycle:** Immutable. **Class:** C.

### 4.39 `audit_logs`
- **Purpose:** Append-only security, patient-access and financial audit trail.
- **Columns:** `id uuid PK`; `occurred_at timestamptz NOT NULL DEFAULT now()`; `actor_user_id uuid FK→users NULL`; `actor_type text NOT NULL`; `branch_id uuid FK NULL`; `action text NOT NULL`; `entity_type text NOT NULL`; `entity_id uuid`; `before_summary jsonb`; `after_summary jsonb`; `ip inet`; `user_agent text`; `request_id text`; `severity text NOT NULL DEFAULT 'INFO'`.
- **PK:** `id`. **FK:** user SET NULL, branch SET NULL.
- **Indexes:** `(occurred_at)`, `(entity_type, entity_id)`, `(actor_user_id)`, `(branch_id, occurred_at)`, `(action)`.
- **Checks:** `severity IN ('INFO','WARN','SECURITY','CRITICAL')`.
- **Lifecycle:** Append-only; no update/delete; retention per policy. Summaries must exclude secrets and unnecessary PHI.
- **Class:** S (metadata), I (action).

### 4.40 `system_settings`
- **Purpose:** Configurable policy and system configuration.
- **Columns:** `id uuid PK`; `key text NOT NULL`; `scope setting_scope NOT NULL DEFAULT 'GLOBAL'`; `branch_id uuid FK NULL`; `value jsonb NOT NULL`; `description text`; `updated_by uuid FK→users`; `created_at`, `updated_at`; `version integer NOT NULL DEFAULT 1`.
- **PK:** `id`. **FK:** branch RESTRICT, user SET NULL.
- **Unique:** `(key, scope, COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'))`.
- **Checks:** `scope='BRANCH'` ⇔ `branch_id IS NOT NULL`.
- **Indexes:** `(key)`. **Lifecycle:** Versioned updates; audited. Secrets are **never** stored here.
- **Class:** I.

---

## 5. Referential integrity summary

- All FKs are explicit; `ON DELETE RESTRICT` for business/financial/audit records.
- Only identity join rows (`user_roles`, `role_permissions`) cascade.
- Financial and audit tables deny `UPDATE`/`DELETE` at the application role level;
  corrections are new records.
- `patients` is global; child records (`appointments`, `invoices`, `payments`,
  `patient_documents`) carry `branch_id` for scope and reporting.

---

## 6. Indexing strategy

- FK columns used in joins/filters are indexed.
- Time-series/report access: `(branch_id, <timestamp>)` composites.
- Appointment conflict: GiST index backing the exclusion constraint.
- Patient search: trigram indexes on names plus `(last_name, first_name, birth_date)` for duplicate detection.
- Audit: `(occurred_at)`, `(entity_type, entity_id)`.
- Avoid speculative indexes; add in the stage that proves the query (with EXPLAIN).

---

## 7. Invariants and integrity controls

### 7.1 Appointment conflict prevention (DB-level)

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE appointments
  ADD CONSTRAINT appointments_dentist_no_overlap
  EXCLUDE USING gist (
    dentist_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('PENDING_PAYMENT','PENDING_CONFIRMATION','CONFIRMED',
                    'CHECKED_IN','IN_PROGRESS'));
```

- Half-open `[)` means 09:00–10:00 and 10:00–11:00 do **not** conflict.
- Terminal statuses (cancelled/rejected/expired/no-show/completed) are excluded so
  their slots can be reused.
- Concurrent conflicting inserts fail at commit → API maps to `409 SLOT_UNAVAILABLE`.
- Tested in `TC-APPT-003/004/005` against real PostgreSQL (never mocked).

### 7.2 Financial consistency

- Transaction-scoped posting: insert payment → allocate → recompute invoice
  `amount_paid`/`balance_due` under `SELECT … FOR UPDATE` on the invoice.
- CHECK constraints keep money non-negative.
- A trigger/service verifies `SUM(allocations) <= invoice.total` and
  `invoice.balance_due = invoice.total - invoice.amount_paid`.
- `payments`/`refunds`/`hmo_settlements` are append-only; reversal records link to the
  original.

### 7.3 Reservation deposit allocation (double-application guard)

- `reservation_fee_applications.reservation_fee_id` is **UNIQUE** → a deposit can be
  applied to at most one invoice, ever (BR-RES-06, FR-045).
- Service checks the fee status is `PAID` (not `REFUNDED`); an already-refunded deposit
  is ineligible (BR-RES-08).
- Application is within the same transaction as invoice recomputation.

### 7.4 Refund balance protection

- Before posting, the service computes refundable balance:
  `eligible = paid_amount − prior_refunds − prior_deductions` for the fee/payment.
- `amount <= eligible` is enforced in the transaction under row lock; a trigger
  additionally rejects over-refund at the database boundary.
- Refunds require `approved_by` and permission `payment.refund` /
  `reservation.refund` (FR-054).

### 7.5 HMO settlement allocation

- `hmo_settlement_allocations` links settlements to claims; sum per claim ≤
  `covered_amount`.
- A claim's status derives from allocated total: `PARTIALLY_SETTLED` or `SETTLED`.
- Settlements are cash recognized only on posting; coverage remains a receivable until
  then (BR-HMO-01).

### 7.6 Idempotency controls

- `payments.idempotency_key`, `refunds.idempotency_key`,
  `hmo_settlements.idempotency_key`, `invoices.idempotency_key` are `UNIQUE`.
- Duplicate submission returns the original record rather than creating a second one
  (TC-PAY-003).
- Keys are scoped by operation; never reused for different payloads.

---

## 8. Historical pricing snapshots

- `invoice_items` stores `service_code_snapshot`, `description_snapshot`,
  `unit_price` and `price_snapshot jsonb` (branch, effective date, source) at issue
  time.
- Later changes to `services` or `branch_service_prices` never alter issued invoices
  (TC-BILL-003).
- Reservation fee amounts are stored on `reservation_fees` at recording time.

---

## 9. Sensitive data protection

- TLS in transit; encrypted volume / encrypted backups at rest (NFR-009).
- Application-level encryption (e.g., AES-GCM with a managed key) for narrative
  medical fields (`patient_medical_histories.notes_encrypted`) and MFA secrets.
- `audit_logs` store summaries, not full clinical/financial payloads; no secrets, card
  data, PINs or CVV.
- Least-privilege DB roles: the app role cannot `UPDATE`/`DELETE` financial or audit
  tables except through controlled functions.
- Backups encrypted; restores verified.
- Data classification is detailed in `../security/DATA-CLASSIFICATION.md`.

---

## 10. Lifecycle and retention

| Data | Lifecycle |
| --- | --- |
| Patients / documents / medical history | Archive only; no ordinary hard delete |
| Appointments | Terminal states retained; history append-only |
| Invoices / payments / refunds / settlements | Append-only; corrections via new linked records |
| Audit logs | Append-only; retention per approved policy (OQ-028) |
| Sessions | Purged after expiry |
| Settings | Versioned; audited |

Retention durations are **policy** (OQ-028) and must be configurable, not hard-coded.

---

## 11. Migrations and rollback considerations

- Prisma schema is the source of truth; migrations are generated and reviewed.
- **No migrations are created or applied in Stage 0.**
- Additive-first: nullable columns → backfill → constraints; avoid destructive rewrites.
- Each structural migration documents a rollback note (in the PR and here when
  structural) and is tested forward and backward in a restored snapshot.
- The exclusion constraint requires `btree_gist`; enable it in the migration that
  introduces `appointments` (Stage 4A).
- Migration jobs run as a one-shot `adcms-migrate` container (NFR-026), not on app
  startup.
- Destructive operations require explicit approval and a backup checkpoint.

---

## 12. Open database design questions

| Ref | Question | Current assumption |
| --- | --- | --- |
| OQ-DB-01 | One active deposit per appointment vs multiple | One active (`UNIQUE appointment_id`) |
| OQ-DB-02 | Invoice vs appointment 1:1 or 1:N | 1:N allowed, `source_appointment_id` nullable |
| OQ-DB-03 | Patient merge strategy | Authorized, audited, reversible; no auto-merge |
| OQ-DB-04 | HMO coverage rounding policy | Exact decimal; policy-defined split |
| OQ-DB-05 | Retention durations | Configurable; pending OQ-028 |
| OQ-DB-06 | Field-level encryption key management | External secret store; documented in Stage 2B |
