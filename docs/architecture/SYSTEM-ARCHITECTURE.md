# System Architecture

**Project:** ADCMS
**Document ID:** ADCMS-ARCH-001
**Status:** Baseline (Stage 0)
**Related:** `SDD.md`, `DATABASE-DESIGN.md`, `API-DESIGN.md`, `INTEGRATION-DESIGN.md`, ADR-001…008

---

## 1. Architectural style

ADCMS is a **modular monolith** deployed as a small set of containers. One NestJS API
process hosts domain modules; one Next.js process serves the UI; one worker runs
BullMQ jobs; PostgreSQL is the system of record; Redis backs jobs. Modules communicate
through in-process public service interfaces and a small set of domain events/jobs.
There are **no microservices and no Kubernetes** in Release 1.0 (ADR-001).

```mermaid
flowchart TB
    U[Staff browser<br/>desktop / tablet / mobile] -->|HTTPS| P[Nginx / reverse proxy]
    P --> W[adcms-web<br/>Next.js]
    P --> A[adcms-api<br/>NestJS]
    W -->|server-side calls| A
    A --> DB[(PostgreSQL<br/>system of record)]
    A --> R[(Redis<br/>jobs / cache)]
    A --> S[[Protected document storage<br/>storage abstraction]]
    K[adcms-worker<br/>BullMQ] --> R
    K --> DB
    K --> S
    M[adcms-migrate<br/>one-shot Prisma migrate] --> DB
    B[adcms-backup<br/>pg_dump + files] --> DB
    B --> S
    B --> O[(Encrypted off-site backup)]
```

Only the reverse proxy publishes ports. PostgreSQL and Redis are on an internal
Docker network and are never publicly exposed.

---

## 2. System context

| Actor / system | Interaction |
| --- | --- |
| Secretary/Receptionist | Patients, reservations, scheduling, payments, check-in |
| Branch Administrator | Branch personnel, branch reports, appointment monitoring |
| Clinic Owner/Manager | Consolidated reports, financial approvals |
| Super Administrator | System configuration, users, roles, audit |
| Dentist | Own schedule, authorized patient info, appointment completion |
| Patient | Not in 1.0; future portal separately scoped |
| HMO provider | External; claims/settlements recorded manually in 1.0 |
| GitHub / GHCR / CI | Source, pipeline, versioned images |
| Future: SMS/email, payment gateway, accounting | Adapter interfaces only |

---

## 3. Container / runtime view

| Container | Responsibility | Public? | Stateful? |
| --- | --- | --- | --- |
| `adcms-web` | Next.js UI, server components, session-aware proxy to API | via proxy | no |
| `adcms-api` | NestJS REST API, domain logic, authorization, audit | via proxy | no |
| `adcms-worker` | BullMQ: reservation expiry, retention, notifications (future) | no | no |
| `adcms-db` | PostgreSQL | **no** | yes (volume) |
| `adcms-redis` | Redis for BullMQ | **no** | mostly ephemeral |
| `adcms-migrate` | One-shot Prisma migration job | no | no |
| `adcms-backup` | Scheduled `pg_dump` + uploads archive | no | writes backups |
| `adcms-proxy` | TLS termination / routing (optional if external proxy used) | yes | no |

Containers are introduced only when their stage needs them (Section 11 of the brief).

---

## 3.1 Implemented foundation (Stage 1A)

The repository now contains a working development foundation; production containers
and business modules are not implemented.

| Component | Implemented | Notes |
| --- | --- | --- |
| `apps/web` | Next.js 16 App Router, Tailwind v4, branded landing, `/api/health` | No shell/auth/business screens |
| `apps/api` | NestJS 11 at `/api/v1`, health/readiness, error envelope, CORS, request IDs, OpenAPI | No business endpoints |
| `apps/worker` | Validated config, lifecycle, graceful shutdown | No jobs, no Redis connection |
| `packages/shared` | Identity constants, API types, utilities | Foundation only |
| `packages/validation` | Zod config schemas | Foundation only |
| `packages/config` | Public/server config separation | Server entry `@adcms/config/server` |
| `packages/ui` | Brand tokens + badge | Minimal |
| `packages/database` | Prisma 7 schema/client, migrations, seed and tests | 41 tables, 11 enums, 7 migrations (Stage 2A/2B) |

Stage 1A readiness returned `503`/`ready:false` before dependencies existed. **Stage 1B**
adds containerized PostgreSQL/Redis and real `SELECT 1`/`PING` readiness probes; the
worker is containerized with a liveness/readiness health server but no registered jobs.
See `../reports/STAGE-1B-COMPLETION-REPORT.md`.

## 4. Module decomposition (API)

Each module owns controllers, services, repositories, DTOs and domain rules. Cross-
module access uses public service interfaces, never another module's repositories.

| Module | Responsibilities | Key requirements |
| --- | --- | --- |
| `IdentityModule` | Users, roles, permissions, sessions, MFA, branch assignments, guards | NFR-002–006, FR-008 |
| `BranchesModule` | Branch CRUD, hours, holidays, staff/dentist assignment | FR-003–005 |
| `PatientsModule` | Registration, search, duplicates, documents, history views | FR-009–016 |
| `DentistsModule` | Profiles, specializations, schedules, leaves, eligibility | FR-017–020, FR-074, FR-075 |
| `SchedulingModule` | Availability math, slot holds, conflict prevention, reassignment | FR-021–028 |
| `ReservationsModule` | Reservation lifecycle, confirmation, fees, refunds, expiry | FR-024, FR-029–036 |
| `ServicesModule` | Categories, services, pricing (standard/branch), durations, fees | FR-037–042, FR-073, FR-081 |
| `BillingModule` | Invoices, line items, adjustments, balances, price snapshots | FR-043–046, FR-049 |
| `PaymentsModule` | Payments, allocations, refunds, idempotency, ledger | FR-047–048, FR-050–054 |
| `HmoModule` | Providers, memberships, LOAs, claims, receivables, settlements | FR-055–061 |
| `ReportingModule` | Operational and financial reports (branch/consolidated) | FR-007, FR-061–071 |
| `AuditModule` | Append-only audit and security events | FR-016, NFR-007, NFR-008 |
| `SettingsModule` | Configurable policy and system settings | Policy rules; Configurability boundary |
| `HealthModule` | Liveness/readiness | NFR-027 |

The worker reuses domain services (expiry, retention) rather than duplicating rules.

---

## 5. Layering and request flow

```
HTTP → Controller (validation, auth context) → Service (domain rules, transactions)
     → Repository (Prisma) → PostgreSQL
```

- Controllers: authenticate, validate DTOs (shared Zod schemas), map to service calls,
  shape responses. No business rules.
- Services: enforce authorization context, branch scope, invariants, transactions,
  audit; own domain events/jobs.
- Repositories: persistence only; parameterized queries via Prisma; can implement
  locking and constraint-aware writes.

**Typical write path (record payment):**

1. Guard resolves session, permission `payment.record`, branch scope.
2. Controller validates payload (amount decimal string, method, invoice id,
   idempotency key).
3. Service loads invoice within branch scope; verifies balance; opens a transaction;
   inserts payment with unique idempotency key; inserts allocation; re-checks balance
   under row lock; writes audit; commits.
4. Response returns posted payment; retries with the same key return the original.

---

## 6. Branch isolation design

Branch scope is a first-class authorization dimension (ADR-003).

- Branch-owned tables carry `branch_id` (patients are global; their documents carry
  the originating/owning branch; appointments/invoices/payments carry `branch_id`).
- The authenticated session yields the set of branch IDs the user may act in.
- Repositories require an explicit branch filter/assertion; a lint/review rule forbids
  unscoped queries on branch-owned tables.
- Cross-branch reads require a specific permission (e.g., `patient.read.cross_branch`).
- Never trust `branchId` from the request body for authorization; verify it is within
  the session's scope (or derive it).

`patients` is deliberately **not** branch-owned (one identity), but visibility is
controlled by branch assignment and explicit cross-branch permissions. Clinical and
financial child records are branch-scoped.

---

## 7. Scheduling and concurrency

- Availability is computed from branch hours, holidays, dentist schedules, breaks,
  leaves, travel buffers and existing appointments using half-open intervals.
- A pending reservation holds a slot by inserting an `appointments` row in a holding
  status inside a transaction.
- The authoritative guard is a PostgreSQL exclusion constraint
  (`EXCLUDE USING gist (dentist_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&)`
  over active statuses). A conflicting concurrent insert fails at commit; the API maps
  the error to `409 SLOT_UNAVAILABLE`.
- Optional advisory locks reduce wasted retries but are not the correctness mechanism.
- Rescheduling updates the appointment and appends `appointment_schedule_history`
  (original schedule is never lost).
- Expiry runs in the worker, re-verifying status before releasing a hold.

See ADR-006 and `BUSINESS-RULES.md` §2.

---

## 8. Financial integrity

- Money uses `NUMERIC(14,2)` (Prisma `Decimal`) or integer minor units; no floats.
- Posting is append-only: payments/refunds/settlements are never silently mutated;
  corrections create linked reversal/adjustment records.
- Idempotency keys (unique) prevent duplicate posting on retries.
- Allocations are single-use and bounded by balances; enforced in transactions with
  row locks plus database constraints.
- Reservation deposit → invoice application is recorded in
  `reservation_fee_applications` with a unique `reservation_fee_id`, so a deposit can
  never be applied twice; refunded deposits are ineligible.
- HMO coverage creates receivables, not cash; settlements allocate to claims.
- Price snapshots on invoice lines protect historical bills.

See ADR-007 and `DATABASE-DESIGN.md` §7.

---

## 9. Authentication and authorization

- Server-managed sessions: opaque session ID in an `HttpOnly`, `Secure`,
  `SameSite` cookie; session state in PostgreSQL (revocable, idle + absolute timeouts).
- Passwords hashed with Argon2id (preferred) or strong bcrypt.
- MFA (TOTP) required for privileged roles.
- Permissions are explicit keys; roles bundle permissions; users may hold multiple
  roles and branch assignments. Effective access = union of permissions ∩ branch scope.
- Every endpoint re-checks permission and branch scope server-side.
- CSRF protection for state-changing requests.

See ADR-008, `../security/RBAC-MATRIX.md`.

---

## 10. Storage, jobs and documents

- **Storage abstraction** (`StoragePort`) with a local filesystem adapter (protected
  volume) now and an S3-compatible adapter later.
- Uploads validated (type/size), randomized names, stored outside web root, served via
  authenticated download endpoints with `Content-Disposition: attachment`.
- **Jobs** (BullMQ): reservation expiry, retention/anonymization, future reminders,
  report pre-computation if needed. Jobs are idempotent and re-check state.

---

## 11. Observability and operability

- Structured JSON logs with request IDs; never log PHI/PII or secrets.
- Health/readiness endpoints (`HealthModule`); Compose healthchecks; container restart
  policies.
- Audit log for security-relevant and financial events.
- Metrics/alerting planned for production (see `../deployment/` and
  `infrastructure/monitoring/`).

---

## 12. Non-functional mapping

| Concern | Mechanism | Requirements |
| --- | --- | --- |
| Branch isolation | Session-derived branch scope + repository assertions | FR-008, NFR-003 |
| Double-booking prevention | DB exclusion constraint + transactions | FR-028, NFR-013 |
| Financial integrity | Append-only ledger, idempotency, decimal money | NFR-014, FR-052 |
| Audit | Append-only audit log | NFR-007, NFR-008 |
| Security | RBAC, sessions, MFA, CSRF, validation, rate limiting | NFR-002–006, NFR-011 |
| Deployment | Docker Compose, containers, healthchecks | NFR-016–018, NFR-027 |
| CI/CD | GitHub Actions, GHCR, approvals | NFR-019–021, NFR-029 |
| Data durability | Volumes, backups, restore drills | NFR-009, NFR-010, NFR-024, NFR-028 |
| Responsiveness | Next.js/Tailwind responsive shell | FR-001, NFR-012 |

---

## 13. Key tradeoffs

| Decision | Benefit | Cost / mitigation |
| --- | --- | --- |
| Modular monolith | Simple ops, single transaction boundary, fast delivery | Must enforce module boundaries by convention/review |
| PostgreSQL exclusion constraints | Correct concurrency without distributed locks | PostgreSQL-specific; documented in ADR-006 |
| Session auth | Revocable, simple, no token sprawl | Needs server-side session store; CSRF protection |
| Single VM | Low cost/ops for initial scale | Vertical scaling limit; DR plan and backups |
| Manual HMO entry | No external integration risk in 1.0 | Operational effort; adapter ready later |
| Local document storage | Simple, private | Must be backed up; S3 adapter planned |

---

## 14. Explicit non-goals for Release 1.0

Microservices, Kubernetes, event streaming platforms, a second database, patient
portal, EDR/charting, imaging, inventory, commissions, online payments, e-invoicing.
Any of these requires an approved ADR and scope change.
