# Project Roadmap

**Project:** ADCMS
**Target release:** 1.0.0
**Status:** Stage 0 complete; Stage 1A awaits authorization
**Related:** `../development/IMPLEMENTATION-PLAN.md` (full per-stage detail), `PROJECT-STATUS.md`, `../requirements/RTM.md`

This roadmap sequences delivery. Every stage ends with a report and stops for explicit
owner authorization. Full fields (database/backend/frontend changes, security controls,
tests, risks) are in `IMPLEMENTATION-PLAN.md`; this document is the sequencing and
coverage authority.

---

## 1. Stage sequence

| Stage | Theme | Depends on | Primary requirements | Exit (summary) |
| --- | --- | --- | --- | --- |
| 0 | Documentation & architecture baseline | — | All (baseline) | Validation passes; no code |
| 1A | Workspace, toolchain, standards | 0 | NFR-019 | Builds/lint/tests green |
| 1B | Docker dev env & CI | 1A | NFR-016/017/020/021/022/024/027/031 | Stack healthy; CI gates |
| 2A | Database foundation & migrations | 1B | FR-002, NFR-026 | Migrations + rollback |
| 2B | Auth, RBAC, audit | 2A | NFR-002–008, NFR-011, FR-008/016 | Security tests pass |
| 2C | Branding, shell, navigation | 2B | FR-001/072, NFR-012 | Accessible responsive shell |
| 3A | Branch management | 2C | FR-003/004/005 | Branch lifecycle + isolation |
| 3B | Patient information | 3A | FR-006, FR-009–016 | One identity; protected docs |
| 3C | Dentists & availability | 3B | FR-017–020, FR-074/075 | Accurate availability |
| 4A | Scheduling engine & calendar | 3C, 5A | FR-021–028, FR-013, NFR-013 | No double booking |
| 4B | Reservation workflow | 4A | FR-024/029/030/034 | Valid transitions/history |
| 4C | Fees, reschedule, cancel, expiry | 4B | FR-030–035 | Fee integrity; expiry safe |
| 5A | Services & pricing | 3A | FR-037–042, FR-073/075/081 | Correct price resolution |
| 5B | Billing | 5A, 4C | FR-043/044/046/049 | Exact itemized bills |
| 5C | Payments, refunds, reconciliation | 5B | FR-045/047/048/050–054, NFR-014 | Ledger integrity |
| 6 | HMO management | 5C | FR-055–061 | Receivables reconcile |
| 7 | Dashboard & reporting | 5C, 6 | FR-007, FR-061–071 | Reports reconcile |
| 8 | Patient portal (PROPOSED) | 7 + approval | OQ-037 | Not authorized |
| 9 | Integration, security, release validation | 7 (8 if approved) | NFR-011/031, all | RC validated |
| 10 | Staging & UAT | 9 | NFR-022/032 | UAT sign-off |
| 11 | Production deployment (authorized) | 10 + approval | NFR-001/009/010/018/023/025/028–033 | Verified production |

> Note: Stage 5A (services/pricing) must be available before Stage 4A can assign
> eligible dentists and price reservations. The sequence above implements 5A before 4A
> operationally if needed; the numbering reflects logical grouping, not a hard order
> conflict.

---

## 2. Requirement coverage

All 114 requirement IDs are mapped to a stage in `../requirements/RTM.md`. Mapping by
range:

| Stage | Functional requirements | Non-functional requirements |
| --- | --- | --- |
| 1A | — | NFR-019 |
| 1B | — | NFR-016, 017, 020, 021, 022, 024, 027, 031 (CI) |
| 2A | FR-002 | NFR-026, (NFR-024) |
| 2B | FR-008, FR-016 | NFR-002, 003, 004, 005, 006, 007, 008, 011 |
| 2C | FR-001, FR-072 | NFR-012 |
| 3A | FR-003, 004, 005 | — |
| 3B | FR-006, 009–016 | (NFR-007/015 applied) |
| 3C | FR-017–020, 074, 075 (model) | — |
| 4A | FR-013, 021–028 | NFR-013 |
| 4B | FR-024, 029, 030, 034 | — |
| 4C | FR-030–035 | — |
| 5A | FR-037–042, 073, 075, 081 | — |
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

FR-075 is modeled in 3C and fully wired in 5A. FR-061/069 appear in both 6 and 7
(data + report).

---

## 3. Stage detail (objectives, deliverables, exit)

### Stage 0 — Documentation and architectural baseline ✅
- **Objectives:** Requirements, architecture, security, UI/UX, testing, deployment baselines.
- **Deliverables:** 60+ documents, RTM (114 IDs), 8 ADRs, Stage 0 report.
- **DB/BE/FE:** none (design only).
- **Security:** threat model, RBAC matrix, privacy/classification.
- **Tests:** inventory planned (121 cases); none executed (no code).
- **Acceptance/Exit:** validation passes; no code/deploy; report submitted.
- **Risks:** documentation drift — mitigated by traceability and change control.

### Stage 1A — Workspace and standards
- **Objectives:** pnpm monorepo, TypeScript strict, lint/format, test runners.
- **Requirements:** NFR-019.
- **Deliverables:** workspace config, package skeletons (honest, empty), tooling, CI skeleton.
- **DB/BE/FE:** scaffolding only.
- **Security:** secret-scan config, dependency policy.
- **Tests:** runner smoke tests.
- **Exit:** install/lint/typecheck/tests green.
- **Risks:** over-scaffolding — avoid fake functionality.

### Stage 1B — Docker dev environment and CI
- **Objectives:** reproducible stack + CI gates.
- **Requirements:** NFR-016/017/020/021/022/024/027/031.
- **Deliverables:** dev/test compose, internal networks, healthchecks, CI/security workflows.
- **DB:** containerized PostgreSQL, no app schema.
- **BE/FE:** container boot only.
- **Security:** no public DB/Redis, secret scanning, scans.
- **Tests:** TC-OPS-001/006/007/008/012–015.
- **Exit:** stack healthy; failing checks fail CI.
- **Risks:** CI cost — cache/pin.

### Stage 2A — Database foundation
- **Objectives:** Prisma schema/migrations and identity/branch foundations.
- **Requirements:** FR-002, NFR-026.
- **Deliverables:** schema, migrate job, seeds, rollback notes.
- **Exit:** migrate up/down tested; persistence.
- **Risks:** destructive migrations — additive-first.

### Stage 2B — Auth, RBAC, audit
- **Objectives:** secure sessions, permissions, branch scope, audit.
- **Requirements:** NFR-002–008/011, FR-008/016.
- **Deliverables:** Identity/Audit modules, guards, MFA, rate limiting, CSRF.
- **Tests:** TC-AUTH/RBAC/BRANCH/AUD/SEC.
- **Exit:** negative-path security tests pass.
- **Risks:** auth bypass — security review.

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

### Stage 4A — Scheduling engine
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

### Stage 5A — Services and pricing
- **Requirements:** FR-037–042, FR-073/075/081.
- **Deliverables:** catalog, categories, durations, fees, branch pricing/availability.
- **Tests:** TC-SVC-001…005.
- **Risks:** price drift — snapshot.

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
| Clinic core | 3A–4C | Branches, patients, dentists, scheduling, reservations |
| Revenue | 5A–6 | Services, billing, payments, HMO |
| Insight | 7 | Reporting |
| Release | 9–11 | Validated, staged, production |

---

## 5. Deferred and proposed work (not 1.0)

FR-036 (reminders), FR-076 (recurring), FR-077 (multi-session), FR-078 (installments),
FR-079 (referrals), FR-080 (follow-up) — `PROPOSED`, pending scope validation.
Patient portal — separate approval. Future modules (EDR, imaging, inventory, commissions,
online payments, e-invoicing, accounting, advanced analytics) are listed in
`../requirements/SCOPE-AND-PRIORITIES.md`.
