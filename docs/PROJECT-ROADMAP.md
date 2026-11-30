# Project Roadmap

**Project:** ADCMS
**Target release:** 1.0.0
**Status:** Stage 2A and Stage 2B formally closed with advisories; Stage 2C not authorized
**Related:** `../development/IMPLEMENTATION-PLAN.md` (full per-stage detail), `PROJECT-STATUS.md`, `../requirements/RTM.md`

Every stage ends with a report and stops for explicit owner authorization. Full
fields (database/backend/frontend changes, security controls, tests, risks) are in
`IMPLEMENTATION-PLAN.md`; this document is the sequencing and coverage authority.

---

## 1. Revised execution order

Services and pricing (5A) precede scheduling (4A) so the service catalog, prices and
dentist eligibility exist before appointments are created.

| Order | Stage | Theme | Depends on | Primary requirements | Exit (summary) |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | Documentation & architecture baseline ✅ | — | All (baseline) | Validation passes; no code |
| 2 | 1A | Workspace, toolchain, standards ✅ | 0 | NFR-019 (partial) | Builds/lint/tests green |
| 3 | 1B | Docker, Compose, GitHub/CI foundation ✅ (remote blocked) | 1A | NFR-016/017/020/021/022/024/027/031 | Stack tested; CI prepared; remote blocked |
| 4 | 2A | Database foundation & migrations ✅ accepted with advisories | 1B | FR-002, NFR-026 | Closed; CI/Security/tag synchronized |
| 5 | 2B | Auth, RBAC, audit ✅ formally closed with advisories | 2A | NFR-002–008, NFR-011, FR-008/016 | Security tests pass; CI/Security/tag synchronized |
| 6 | 2C | Branding, shell, navigation | 2B | FR-001/072, NFR-012 | Accessible responsive shell |
| 7 | 3A | Branch management | 2C | FR-003/004/005 | Branch lifecycle + isolation |
| 8 | 3B | Patient information | 3A | FR-006, FR-009–016 | One identity; protected docs |
| 9 | 3C | Dentists & availability | 3B | FR-017–020, FR-074/075 | Accurate availability |
| 10 | 5A | Dental services & pricing | 3A | FR-037–042, FR-073/075/081 | Correct price and eligibility |
| 11 | 4A | Scheduling engine & calendar | 5A, 3C | FR-021–028, FR-013, NFR-013 | No double booking |
| 12 | 4B | Reservation workflow | 4A | FR-024/029/030/034 | Valid transitions/history |
| 13 | 4C | Fees, reschedule, cancel, expiry | 4B | FR-030–035 | Fee integrity; expiry safe |
| 14 | 5B | Billing | 5A, 4C | FR-043/044/046/049 | Exact itemized bills |
| 15 | 5C | Payments, refunds, reconciliation | 5B | FR-045/047/048/050–054, NFR-014 | Ledger integrity |
| 16 | 6 | HMO management | 5C | FR-055–061 | Receivables reconcile |
| 17 | 7 | Dashboard & reporting | 5C, 6 | FR-007, FR-061–071 | Reports reconcile |
| 18 | 8 | Patient portal (PROPOSED) | 7 + approval | OQ-037 | Not authorized |
| 19 | 9 | Integration, security, release validation | 7 (8 if approved) | NFR-011/031 | RC validated |
| 20 | 10 | Staging & UAT | 9 | NFR-022/032 | UAT sign-off |
| 21 | 11 | Production deployment (authorized) | 10 + approval | NFR-001/009/010/018/023/025/028–033 | Verified production |

---

## 1.1 UI design baseline (cross-cutting)

**ADCMS UI Design Baseline v1.0** is implemented as a visual preview at `/dashboard`
(approved image preserved and documented). It establishes the app shell, sidebar/header,
tokens and dashboard composition for all later modules. Business data, authentication,
RBAC and module functionality remain stage-gated; the preview uses clearly labelled
synthetic data and does not advance functional requirement status.

## 2. Requirement coverage

All 114 requirement IDs are mapped to a stage in `../requirements/RTM.md`.

| Stage | Functional requirements | Non-functional requirements |
| --- | --- | --- |
| 1A | — | NFR-019 (partial: local repo only) |
| 1B | — | NFR-016, 017, 020, 021, 022, 024, 027, 031 |
| 2A | FR-002 | NFR-026 |
| 2B | FR-008, FR-016 | NFR-002–008, NFR-011 |
| 2C | FR-001, FR-072 | NFR-012 |
| 3A | FR-003, 004, 005 | — |
| 3B | FR-006, 009–016 | — |
| 3C | FR-017–020, 074, 075 (model) | — |
| 5A | FR-037–042, 073, 075, 081 | — |
| 4A | FR-013, 021–028 | NFR-013 |
| 4B | FR-024, 029, 030, 034 | — |
| 4C | FR-030–035 | — |
| 5B | FR-043, 044, 046, 049 | — |
| 5C | FR-014, 045, 047, 048, 050–054 | NFR-008, 014 |
| 6 | FR-055–061 | — |
| 7 | FR-007, 061–071 | — |
| 9 | — | NFR-011, 031 |
| 10 | — | NFR-022, 032 |
| 11 | — | NFR-001, 009, 010, 018, 023, 025, 028, 029, 032, 033 |

**Deferred / proposed (not in 1.0):** FR-036, FR-076, FR-077, FR-078, FR-079, FR-080
are `PROPOSED` and mapped to `Future` in the RTM. They are explicitly deferred pending
scope validation and are **not** covered by Stages 0–11 for Release 1.0.

FR-061/069 appear in both 6 (data) and 7 (report). FR-075 is modeled in 3C and wired
in 5A.

---

## 3. Stage detail (objectives, deliverables, exit)

### Stage 0 — Documentation and architectural baseline ✅
- **Objectives:** Requirements, architecture, security, UI/UX, testing, deployment baselines.
- **Deliverables:** 50+ documents, RTM (114 IDs), 8 ADRs, Stage 0 report.
- **DB/BE/FE:** none (design only).
- **Security:** threat model, RBAC matrix, privacy/classification.
- **Tests:** inventory planned (121 cases); none executed (no code).
- **Acceptance/Exit:** validation passes; no code/deploy; report submitted.
- **Risks:** documentation drift — mitigated by traceability and change control.

### Stage 1A — Workspace and development foundation ✅
- **Objectives:** pnpm monorepo, strict TypeScript, toolchain, package skeletons,
  web/API/worker foundations, shared packages, tests.
- **Requirements:** NFR-019 partial (local Git); infrastructure readiness for later stages.
- **Deliverables:** `apps/{web,api,worker}`, `packages/{shared,validation,config,ui,database}`,
  root scripts, ESLint/Prettier/EditorConfig, `.env.example`, tests, docs.
- **DB/BE/FE:** Prisma tooling only (no models); health/readiness API; branded landing.
- **Security:** restricted CORS, headers, config validation, request IDs, safe logs,
  secret scan, dependency audit.
- **Tests:** 33 unit/API, 2 integration, 5 E2E (all passing).
- **Exit:** `pnpm verify` equivalent checks green; report. ✅
- **Risks:** Node 26/Prisma support (advisory); Nest 12 ESM (resolved by Nest 11).

### Stage 1B — Docker, PostgreSQL/Redis, GitHub and CI foundation ✅ (local; remote blocked)
- **Objectives:** reproducible container stack, runtime remediation, container security,
  GitHub/CI foundation.
- **Requirements:** NFR-016/017/020/021/022/024/027/031 (partial), NFR-018/019/030/033
  in progress.
- **Deliverables:** Node 24.22.3; multi-stage web/API/worker images; Compose base +
  development/test/production-like; PostgreSQL 17.12 + Redis 7.4.12; Nginx proxy; real
  readiness probes; worker health; Trivy/SBOM; CI/security/release workflows.
- **DB:** containerized empty PostgreSQL with `btree_gist`; no business tables or
  migrations.
- **BE/FE:** container runtime only; no new business behavior.
- **Security:** non-root, read-only FS, cap drop, no Docker socket, no DB/Redis ports,
  clean scans, required secrets, gitleaks/actionlint locally.
- **Tests:** Docker smoke, outage/recovery, persistence, non-root, isolation, E2E,
  graceful shutdown; 40 unit/API, 2 integration, 5 Playwright.
- **Exit:** local stack passes; **GitHub push/Actions/GHCR blocked by public repo**.
- **Risks:** Prisma/Alpine compatibility at 2A; remote authorization; image rebuild/scan
  discipline.

### Stage 2A — Database foundation ✅ formally closed
- **Objectives:** Prisma schema/migrations and identity/branch foundations.
- **Requirements:** FR-002, NFR-026.
- **Deliverables:** 40-table/11-enum schema, 5 migrations, migrate job, least-privilege
  roles, synthetic seeds, drift/rollback tests, database docs, evidence.
- **Exit:** fresh migration, repeated deploy, drift, rollback, constraints, branch
  isolation and privilege tests pass (84/84); independent review accepted with advisories;
  formal closure is complete. Stage 2B was subsequently implemented and closed.
- **Risks:** destructive migrations — additive-first; no production migration yet.

### Stage 2B — Auth, RBAC, audit ✅ formally closed with advisories
- **Plan:** `../plans/STAGE-2B-IMPLEMENTATION-PLAN.md`.
- **Objectives:** secure sessions, permissions, branch scope, audit.
- **Requirements:** NFR-002–008/011, FR-008/016.
- **Deliverables:** Identity/Audit modules, guards, MFA, rate limiting, CSRF, admin/audit
  APIs and screens; 41-table/7-migration schema.
- **Tests:** TC-AUTH/RBAC/BRANCH/AUD/SEC; 42/42 security, 84/84 database, 12/12 host
  Playwright and 11 authenticated external Playwright tests with one documented skip.
- **Exit:** independent acceptance and owner formal closure with advisories; GitHub CI,
  Security and `stage-2b-v1.0.0` synchronized. Stage 2C is not authorized.
- **Risks:** auth bypass, session leakage, PHI exposure — mitigated by security review,
  no PHI logging and append-only audit; residual advisories tracked in status.
- **Closure:** `../reports/STAGE-2B-FORMAL-CLOSURE-REPORT.md`.

### Stage 2C — Branding and shell
- **Objectives:** branded responsive shell/navigation.
- **Requirements:** FR-001/072, NFR-012.
- **Deliverables:** app shell, tokens, components, states.
- **Tests:** TC-UI-001…004, TC-BRAND-001.
- **Exit:** accessible responsive shell.
- **Risks:** accessibility regressions.

### Stage 3A — Branches
- **Requirements:** FR-003/004/005.
- **Deliverables:** branch CRUD, hours, holidays, assignments.
- **Tests:** TC-BRANCH-001/002/005.
- **Risks:** deactivation semantics.

### Stage 3B — Patients
- **Requirements:** FR-006, FR-009–016.
- **Deliverables:** registration/search/duplicates/docs/history/audit.
- **Tests:** TC-PAT-001…007.
- **Risks:** PHI leakage — minimize/log redaction.

### Stage 3C — Dentists
- **Requirements:** FR-017–020, FR-074/075.
- **Deliverables:** profiles, schedules, breaks/leaves, specializations, eligibility.
- **Tests:** TC-DENT-001/002/005.
- **Risks:** timezone errors.

### Stage 5A — Services and pricing
- **Requirements:** FR-037–042, FR-073/075/081.
- **Deliverables:** catalog, categories, durations, fees, branch pricing/availability.
- **Tests:** TC-SVC-001…005.
- **Exit:** price/eligibility resolution correct before scheduling begins.
- **Risks:** price drift — snapshot on invoices.

### Stage 4A — Scheduling engine
- **Depends on:** 5A (services/pricing/eligibility) and 3C (dentist schedules).
- **Requirements:** FR-013, FR-021–028, NFR-013.
- **Deliverables:** availability, holds, exclusion constraint, calendar, reassignment.
- **Tests:** TC-APPT-001…005/008, TC-DENT-003/004/006.
- **Exit:** concurrency tests pass on real PostgreSQL.
- **Risks:** concurrency — DB-backed tests mandatory.

### Stage 4B — Reservation workflow
- **Requirements:** FR-024/029/030/034.
- **Deliverables:** creation, confirmation queue, status machine/history.
- **Tests:** TC-RES-001/002, TC-APPT-006.
- **Risks:** status/payment/refund conflation.

### Stage 4C — Fees, reschedule, cancel, expiry
- **Requirements:** FR-030–035.
- **Deliverables:** fee recording/deduction/refunds, reschedule/cancel, expiry worker.
- **Tests:** TC-RES-003…010.
- **Risks:** double application — unique constraint.

### Stage 5B — Billing
- **Requirements:** FR-043/044/046/049.
- **Deliverables:** invoices, items, adjustments, issue/void, snapshots.
- **Tests:** TC-BILL-001/003/004.
- **Risks:** float errors — Decimal only.

### Stage 5C — Payments and reconciliation
- **Requirements:** FR-014/045/047/048/050–054, NFR-014.
- **Deliverables:** payments, allocations, idempotency, reversals, refunds, acknowledgments.
- **Tests:** TC-PAY-001…008, TC-RES-005/006/008/009.
- **Risks:** over-allocation — transactions/locks.

### Stage 6 — HMO
- **Requirements:** FR-055–061.
- **Deliverables:** providers, memberships, LOAs, claims, receivables, settlements.
- **Tests:** TC-HMO-001…006.
- **Risks:** double counting cash vs receivable.

### Stage 7 — Reporting
- **Requirements:** FR-007, FR-061–071.
- **Deliverables:** report APIs/UI, exports, consolidated scope.
- **Tests:** TC-RPT-001…010.
- **Risks:** performance — index with EXPLAIN.

### Stage 8 — Patient portal (PROPOSED)
- **Status:** Not authorized; requires separate scope, security/privacy design and ADR.
- **Requirements:** OQ-037 (and FR-036/076–080 only if separately approved).
- **Exit:** N/A for 1.0.

### Stage 9 — Integration, security, release validation
- **Requirements:** NFR-011/031.
- **Deliverables:** full suites, scans, accessibility/perf, RC.
- **Exit:** all 1.0 requirements verified; no open critical/high.
- **Risks:** late defects — buffer.

### Stage 10 — Staging and UAT
- **Requirements:** NFR-022/032.
- **Deliverables:** staging, UAT, drills.
- **Exit:** sign-off; no SEV-1/2.
- **Risks:** environment drift — same images.

### Stage 11 — Production deployment
- **Requirements:** NFR-001/009/010/018/023/025/028–033.
- **Deliverables:** production install, migration, backups, monitoring, verification.
- **Exit:** verified; release 1.0.0; report.
- **Risks:** deployment failure — rollback ready.

---

## 4. Milestones

| Milestone | Stages | Outcome |
| --- | --- | --- |
| Foundation | 0–2C | Secure, branded, deployable skeleton |
| Clinic core | 3A–3C, 5A–4C | Branches, patients, dentists, services, scheduling, reservations |
| Revenue | 5B–6 | Billing, payments, HMO |
| Insight | 7 | Reporting |
| Release | 9–11 | Validated, staged, production |

---

## 5. Deferred and proposed work (not 1.0)

FR-036 (reminders), FR-076 (recurring), FR-077 (multi-session), FR-078 (installments),
FR-079 (referrals), FR-080 (follow-up) — `PROPOSED`, pending scope validation.
Patient portal — separate approval. Future modules (EDR, imaging, inventory, commissions,
online payments, e-invoicing, accounting, advanced analytics) are listed in
`../requirements/SCOPE-AND-PRIORITIES.md`.
