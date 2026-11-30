# Implementation Plan

**Project:** ADCMS
**Status:** Plan baseline (Stage 0). **Only Stage 0 is complete; no later stage is authorized.**
**Related:** `../PROJECT-ROADMAP.md`, `STAGE-ACCEPTANCE-CRITERIA.md`, `DEFINITION-OF-DONE.md`, `../requirements/RTM.md`

Stages are sequential. Each stage ends with a completion report and stops for explicit
owner authorization. Requirements listed are the primary scope; see the RTM for exact
mapping.

### Revised execution order (Stage 1A decision)

Dental services and pricing (5A) are implemented **before** the scheduling engine
(4A) and reservation workflow (4B/4C), so service eligibility and prices exist before
appointments are created:

`3A → 3B → 3C → 5A → 4A → 4B → 4C → 5B → 5C`

Stage identifiers and requirement IDs are unchanged. The roadmap reflects this order.

---

## Stage 0 — Documentation and architectural baseline ✅ COMPLETE

- **Objectives:** Establish requirements, architecture, security, UI/UX, testing and
  deployment baselines.
- **Deliverables:** Documentation set, RTM (114 IDs), ADRs, Stage 0 report.
- **Exit criteria:** Validation passes; no application code or deployment created.
- **Status:** Complete with advisories (see Stage 0 report).

---

## Stage 1A — Repository structure, monorepo and development standards ✅ COMPLETE

- **Objectives:** Create the pnpm workspace and toolchain so later stages build on a
  consistent foundation.
- **Dependencies:** Stage 0.
- **Requirements:** NFR-019; supports all later work.
- **Deliverables (actual):** `pnpm-workspace.yaml`, root scripts, strict TypeScript
  base config, ESLint/Prettier/EditorConfig, `.nvmrc`/engines, `.env.example`,
  `packages/{shared,validation,config,ui,database}` and
  `apps/{web,api,worker}` foundations, tests, docs validation and secret-scan scripts.
- **Database:** Prisma 7 tooling + model-free schema; no migrations or connection.
- **Backend/Frontend:** health/readiness API, branded landing page, worker lifecycle;
  no business behavior.
- **Security:** restricted CORS, security headers, Zod config validation, request IDs,
  structured safe logging, secret scan, dependency audit.
- **Tests (actual):** 33 unit/API, 2 integration, 5 Playwright E2E — all passing.
- **Acceptance:** install, format, lint, typecheck, tests and builds green.
- **Risks:** Node 26/Prisma official support (advisory); Nest 12 ESM (resolved with
  Nest 11 + ADR-009); over-scaffolding (avoided).
- **Exit criteria:** Workspace builds and validates; report submitted. ✅

---

## Stage 1B — Docker, PostgreSQL/Redis, GitHub and CI foundation ✅ LOCAL COMPLETE (remote blocked)

- **Objectives:** reproducible container stack, Node/Prisma remediation, container
  security, CI/GitHub foundation.
- **Dependencies:** 1A.
- **Requirements:** NFR-016, NFR-017, NFR-020, NFR-021, NFR-022, NFR-024, NFR-027,
  NFR-031; partial NFR-018/019/030/033.
- **Deliverables (actual):** Node 24.22.3; multi-stage web/API/worker + dev images;
  Compose base/development/test/production-like; PostgreSQL 17.12; Redis 7.4.12;
  Nginx proxy; real readiness probes; worker health; scripts; Trivy/SBOM; CI/security/
  release workflows; ADR-010/011 and deployment/security docs.
- **Database:** empty PostgreSQL, UTF8/C.UTF-8, UTC, `btree_gist`; **no business tables
  or migrations**.
- **Backend/Frontend/Worker:** container runtime only; worker has no jobs.
- **Security:** non-root, read-only FS, cap drop, no Docker socket, no DB/Redis ports,
  required secrets, clean image scans, gitleaks/actionlint.
- **Tests:** 40 unit/API, 2 integration, 5 host E2E, 5 container E2E; Docker smoke,
  outage/recovery, persistence, non-root, isolation, graceful shutdown; linux/amd64
  builds executed under emulation.
- **Acceptance:** all local Docker/security/application gates pass.
- **Blocked:** GitHub push, Actions execution and GHCR publication because
  `mitayag/adcms` exists as a public repository; explicit owner authorization required.
- **Exit criteria:** local implementation/report complete; remote integration reported
  blocked. Do not proceed to Stage 2A without authorization.

## Stage 2A — Database foundation and migration framework ✅ formally closed

- **Objectives:** Establish Prisma schema, migration workflow and baseline identity/
  branch tables needed by later stages.
- **Dependencies:** 1B.
- **Requirements:** FR-002, NFR-026, NFR-024 (DB volume).
- **Deliverables:** Prisma schema for identity/branch foundations; `adcms-migrate`
  one-shot job; migration conventions; synthetic seed harness; `btree_gist` plan.
- **Database:** initial migrations (additive), rollback notes.
- **Backend:** database package with Prisma client; no HTTP domain yet.
- **Frontend:** none.
- **Security:** least-privilege DB roles; no secrets in schema.
- **Tests:** TC-OPS-004 (migration forward/rollback), TC-OPS-002 (persistence).
- **Acceptance:** migrate up/down in CI against real PostgreSQL; seeds synthetic.
- **Risks:** destructive migrations; use additive-first.
- **Exit criteria:** migrations reproducible; report. **Status:** formally closed with
  advisories after 84/84 database tests, CI/Security success and GitHub synchronization.
  Stage 2B was subsequently implemented and formally closed with advisories. Do not start
  Stage 2C without authorization.

---

## Stage 2B — Authentication, authorization, RBAC and audit foundation ✅ formally closed

- **Objectives:** Secure login, sessions, permissions, branch scope, MFA (design/impl),
  audit.
- **Dependencies:** 2A.
- **Requirements:** NFR-002–008, NFR-011; FR-008, FR-016.
- **Deliverables:** `IdentityModule`, `AuditModule`, session store, guards, permission
  seeding (roles/permissions from RBAC matrix), login/logout/MFA endpoints, audit
  service, rate limiting, CSRF.
- **Database:** users, roles, permissions, user_roles, role_permissions, user_branches,
  sessions, audit_logs.
- **Backend:** auth/RBAC/audit APIs.
- **Frontend:** login, account settings, MFA enrollment, 403.
- **Security:** Argon2id, HttpOnly cookies, timeouts, MFA for privileged, deny-by-default.
- **Tests:** TC-AUTH-001…005, TC-RBAC-001…004, TC-BRANCH-003/004, TC-AUD-001/003/004,
  TC-SEC-001/004/006.
- **Acceptance:** unauthenticated/unauthorized access denied; audit written; branch
  scope enforced; independent review accepted with advisories.
- **Risks:** auth bypass; security review required.
- **Exit criteria:** security tests pass; report. **Status:** formally closed with
  advisories after 42/42 security checks, 84/84 database checks, browser suites,
  CI/Security success and `stage-2b-v1.0.0`. No Stage 2C work is authorized.

---

### Cross-cutting — ADCMS UI Design Baseline v1.0

The approved dashboard baseline is implemented as a visual preview at `/dashboard`
(shell, header, sidebar, KPI cards, table, quick actions, reservations, chart). It does
not implement authentication, RBAC, branch enforcement, database schema or business
modules. Stage 2C will connect the shell/nav to real permissions and role/branch data;
business modules remain in their authorized stages.

## Stage 2C — Clinic branding, application shell and navigation

- **Objectives:** Deliver the branded, responsive shell and navigation.
- **Dependencies:** 2B.
- **Requirements:** FR-001, FR-072, NFR-012.
- **Deliverables:** app shell, sidebar, header, branch selector, user menu, design
  tokens, component library, empty/loading/error states, responsive layouts.
- **Database:** none.
- **Backend:** settings read for branding (if needed).
- **Frontend:** shell and reusable components.
- **Security:** UI hiding is not authorization; nav permission-aware.
- **Tests:** TC-UI-001…004, TC-BRAND-001, TC-BRANCH-003 (nav scope).
- **Acceptance:** responsive, keyboard accessible, branded with preserved logo.
- **Risks:** accessibility regressions; add automated checks.
- **Exit criteria:** UI tests pass; report.

---

## Stage 3A — Branch management

- **Dependencies:** 2C.
- **Requirements:** FR-003, FR-004, FR-005.
- **Deliverables:** branch CRUD/activation, hours, holidays, staff/dentist assignment
  UI/API.
- **Database:** branches, branch_operating_hours, branch_holidays, user_branches,
  dentist_branches.
- **Backend:** `BranchesModule`.
- **Frontend:** branch list/detail.
- **Security:** branch permissions; audit.
- **Tests:** TC-BRANCH-001/002/005.
- **Acceptance:** branch lifecycle works; hours/holidays persist; audits written.
- **Risks:** deactivation semantics; ensure no hard delete.
- **Exit criteria:** tests pass; report.

---

## Stage 3B — Centralized patient information management

- **Dependencies:** 3A.
- **Requirements:** FR-006, FR-009–FR-016.
- **Deliverables:** registration, search, duplicate detection, updates, history views,
  documents, audit.
- **Database:** patients, patient_documents, patient_medical_histories.
- **Backend:** `PatientsModule`, storage port (local adapter).
- **Frontend:** patient list/profile/registration.
- **Security:** cross-branch permission, document upload/download protection, audit.
- **Tests:** TC-PAT-001…007, TC-BRANCH-007, TC-SEC-003/007, TC-AUD-001.
- **Acceptance:** one identity, duplicate flag (no auto-merge), protected documents.
- **Risks:** PHI leakage in search/logs; minimize.
- **Exit criteria:** tests pass; report.

---

## Stage 3C — Dentist management, specializations and availability

- **Dependencies:** 3B.
- **Requirements:** FR-017–FR-020, FR-074, FR-075 (eligibility model).
- **Deliverables:** dentist profiles, branches, schedules, breaks/leaves,
  specializations, eligibility.
- **Database:** dentists, dentist_branches, dentist_schedules, dentist_unavailability,
  dentist_service_eligibility.
- **Backend:** `DentistsModule`.
- **Frontend:** dentist list/profile.
- **Security:** own-schedule limits; audit.
- **Tests:** TC-DENT-001/002/005.
- **Acceptance:** availability data correct; no conflicts from schedule config.
- **Risks:** timezone/time-of-day errors; use injected clock/timezone.
- **Exit criteria:** tests pass; report.

---

## Stage 4A — Appointment scheduling engine and calendar

- **Dependencies:** 3C, 5A (services needed for eligibility/pricing; can be sequenced
  with a minimal service fixture if approved).
- **Requirements:** FR-021–FR-028, FR-013; NFR-013.
- **Deliverables:** availability engine, slot holds, exclusion constraint, calendar,
  reassignment.
- **Database:** appointments, appointment_status_history (partial),
  appointment_schedule_history, exclusion constraint + `btree_gist`.
- **Backend:** `SchedulingModule`.
- **Frontend:** calendar, availability picker.
- **Security:** branch scope; conflict errors; audit.
- **Tests:** TC-APPT-001…005/008, TC-DENT-003/004/006, concurrency on real PostgreSQL.
- **Acceptance:** no double booking under concurrency; half-open adjacency works.
- **Risks:** concurrency correctness; mandatory DB-backed tests.
- **Exit criteria:** concurrency tests pass; report.

---

## Stage 4B — Reservation workflow and secretary confirmation

- **Dependencies:** 4A.
- **Requirements:** FR-024, FR-029, FR-030, FR-034 (status machine), FR-013/014.
- **Deliverables:** reservation creation, confirmation queue, confirm/reject, status
  transitions/history, check-in/start/complete.
- **Database:** appointments status usage, appointment_status_history.
- **Backend:** `ReservationsModule`, state machine.
- **Frontend:** new reservation, confirmation queue, detail.
- **Security:** permission boundaries; audit every transition.
- **Tests:** TC-RES-001/002, TC-APPT-006, TC-UI-004.
- **Acceptance:** only valid transitions; history complete.
- **Risks:** status/ payment separation; keep independent fields.
- **Exit criteria:** tests pass; report.

---

## Stage 4C — Reservation fees, rescheduling and cancellation

- **Dependencies:** 4B.
- **Requirements:** FR-030–FR-035.
- **Deliverables:** fee recording, deduction linkage, refunds, reschedule/cancel,
  expiration worker.
- **Database:** reservation_fees, reservation_fee_applications (at 5C), schedule history.
- **Backend:** `ReservationsModule` + worker.
- **Frontend:** fee/refund, reschedule/cancel dialogs.
- **Security:** refund authorization; no silent fee changes.
- **Tests:** TC-RES-003/004/007/008/009/010, TC-RES-005/006 (with 5C).
- **Acceptance:** expiration releases holds; refunds bounded; deposit rules enforced.
- **Risks:** double application; unique constraint mandatory.
- **Exit criteria:** tests pass; report.

---

## Stage 5A — Dental services and pricing

- **Dependencies:** 3A.
- **Requirements:** FR-037–FR-042, FR-073, FR-075, FR-081.
- **Deliverables:** categories, services, durations, fees, branch pricing/availability,
  eligibility.
- **Database:** service_categories, services, branch_service_prices,
  dentist_service_eligibility.
- **Backend:** `ServicesModule`.
- **Frontend:** service management.
- **Security:** price changes audited; no client-trusted price.
- **Tests:** TC-SVC-001…005, TC-BRAND-002/003.
- **Acceptance:** price resolution correct per branch/date; deactivation safe.
- **Risks:** price drift; snapshot on invoice.
- **Exit criteria:** tests pass; report.

---

## Stage 5B — Billing and transaction management

- **Dependencies:** 5A, 4C.
- **Requirements:** FR-043, FR-044, FR-049 (computation), FR-046 (adjustments model).
- **Deliverables:** invoices, line items, price snapshots, issue/void, balance compute.
- **Database:** invoices, invoice_items, invoice_adjustments.
- **Backend:** `BillingModule`.
- **Frontend:** invoice editor/detail.
- **Security:** authorization for adjustments/voids.
- **Tests:** TC-BILL-001/003/004.
- **Acceptance:** exact totals; immutable snapshots.
- **Risks:** floating point; enforce Decimal.
- **Exit criteria:** tests pass; report.

---

## Stage 5C — Payments, deductions, refunds and reconciliation

- **Dependencies:** 5B.
- **Requirements:** FR-045, FR-047, FR-048, FR-050–FR-054; NFR-014, NFR-008.
- **Deliverables:** payments, allocations, idempotency, reversals, refunds, deposit
  application, acknowledgments, reconciliation reports (data side).
- **Database:** payments, payment_allocations, refunds, reservation_fee_applications.
- **Backend:** `PaymentsModule`.
- **Frontend:** payment entry, refund request/approval, acknowledgment.
- **Security:** append-only, idempotency, refund approval, audit.
- **Tests:** TC-PAY-001…008, TC-RES-005/006/008/009, TC-BILL-002, TC-AUD-002.
- **Acceptance:** no duplicate posting; balances exact; refunds bounded/authorized.
- **Risks:** concurrency over-allocation; transaction + row locks.
- **Exit criteria:** tests pass; report.

---

## Stage 6 — HMO management

- **Dependencies:** 5C.
- **Requirements:** FR-055–FR-061.
- **Deliverables:** providers, memberships, LOAs, claims, receivables, settlements,
  allocations, reports data.
- **Database:** hmo_providers, patient_hmo_memberships, hmo_authorizations, hmo_claims,
  hmo_settlements, hmo_settlement_allocations.
- **Backend:** `HmoModule`.
- **Frontend:** HMO management.
- **Security:** financial permissions; no auto-conversion of rejected claims.
- **Tests:** TC-HMO-001…006.
- **Acceptance:** coverage is receivable; settlements reconcile.
- **Risks:** double counting; separate cash vs receivable.
- **Exit criteria:** tests pass; report.

---

## Stage 7 — Dashboard and reporting

- **Dependencies:** 5C, 6.
- **Requirements:** FR-007, FR-061–FR-071.
- **Deliverables:** report APIs/UI, exports, consolidated scope.
- **Database:** read queries/indexes; no new tables unless justified.
- **Backend:** `ReportingModule`.
- **Frontend:** reports hub and views.
- **Security:** report permissions; branch/consolidated scope.
- **Tests:** TC-RPT-001…010, TC-BRANCH-006.
- **Acceptance:** reports reconcile to ledger; scopes correct.
- **Risks:** performance; add indexes with EXPLAIN.
- **Exit criteria:** tests pass; report.

---

## Stage 8 — Patient-facing portal (PROPOSED, not authorized)

- **Status:** Subject to approval. Not part of Release 1.0. Do not implement.
- **Requirements:** patient portal scope (OQ-037), possibly FR-036/076–080 if approved.
- **Note:** If approved, requires separate security/privacy design (public attack
  surface, consent, notifications) and an ADR.

---

## Stage 9 — System integration, security testing and release validation

- **Dependencies:** 7 (and 8 only if approved).
- **Requirements:** NFR-011, NFR-031, cross-cutting.
- **Deliverables:** full integration/E2E/security suites, performance sanity,
  accessibility audit, dependency/container scans, release checklist.
- **Database:** none beyond fixes.
- **Backend/Frontend:** hardening and fixes.
- **Security:** penetration-style negative tests, threat-model review.
- **Tests:** all TC-* except deferred; security plan execution.
- **Acceptance:** all Release 1.0 requirements verified with evidence.
- **Risks:** late defects; schedule buffer.
- **Exit criteria:** release candidate validated; report.

---

## Stage 10 — Staging deployment and user acceptance testing

- **Dependencies:** 9.
- **Requirements:** NFR-022, NFR-032.
- **Deliverables:** staging deployment, UAT scripts, migration/restore drills,
  acceptance sign-off.
- **Security:** staging HTTPS, restricted access, synthetic data.
- **Tests:** acceptance test plan; backup/restore and migration drills.
- **Acceptance:** UAT sign-off; no SEV-1/2 defects open.
- **Risks:** environment drift; use same images.
- **Exit criteria:** UAT complete; report.

---

## Stage 11 — Authorized production deployment

- **Dependencies:** 10 and explicit owner approval.
- **Requirements:** NFR-001, NFR-009, NFR-010, NFR-018, NFR-023, NFR-025, NFR-028,
  NFR-029, NFR-032, NFR-033.
- **Deliverables:** production install, secrets, migrations, deployment, backups,
  monitoring, post-deploy verification, rollback readiness.
- **Security:** HTTPS, internal DB/Redis, encrypted backups, restricted deploy access.
- **Tests:** TC-OPS-001…017, post-deployment verification.
- **Acceptance:** health checks pass; backups verified; rollback tested.
- **Risks:** deployment failure; maintain prior image/digest and backup checkpoint.
- **Exit criteria:** production verified; report; release 1.0.0 tagged.

---

## Cross-stage rules

- Each stage has a completion report in `docs/reports/`.
- No stage begins without explicit authorization.
- Requirements move from `NOT_STARTED` to `IMPLEMENTED` only with code + passing tests;
  to `VERIFIED` only with executed evidence; to `ACCEPTED` only with owner/UAT sign-off.
- Update RTM, changelog, docs, risks and test inventory within the stage.
