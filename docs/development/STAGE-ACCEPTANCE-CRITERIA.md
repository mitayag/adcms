# Stage Acceptance Criteria

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `IMPLEMENTATION-PLAN.md`, `DEFINITION-OF-DONE.md`, `../PROJECT-ROADMAP.md`

A stage is accepted only when **all** criteria are met with recorded evidence, the
completion report is written, and the owner authorizes the next stage. Tests must be
executed (not merely planned), and results reported honestly.

**Revised order (Stage 1A):** 3A → 3B → 3C → 5A → 4A → 4B → 4C → 5B → 5C.
Services/pricing precede scheduling so eligibility and prices exist before booking.

---

## Stage 0 — Documentation baseline ✅

- [x] Required documentation set exists with substantive content.
- [x] All 81 FR and 33 NFR present; 114 unique IDs.
- [x] RTM covers every requirement; statuses show no implementation.
- [x] Roadmap covers every requirement or explicitly defers it.
- [x] Unresolved business rules documented with assumptions/config boundaries.
- [x] Architecture decisions documented (ADR-001…008).
- [x] Threat model present and covers required scenarios.
- [x] Docker and GitHub CI/CD plans documented (no active deploy).
- [x] Branding asset preserved (`assets/branding/clinic-logo.png`).
- [x] Internal references consistent; no secrets/sensitive data.
- [x] No application code, migrations, images, remote repos or deployments.
- [x] Completion report with readiness assessment.
- **Evidence:** documentation tree, validation output, Stage 0 report.

---

## Stage 1A — Workspace and standards ✅

- [x] pnpm workspace builds; TypeScript strict config active.
- [x] ESLint/Prettier configured; lint and format clean.
- [x] Package skeletons exist without fake functionality.
- [x] Test runners (Jest/Vitest) execute real tests (33 unit/API).
- [x] CI skeleton validates format/lint/typecheck/tests (Stage 1B activates it).
- [x] Docs validation + secret-scan scripts run.
- [x] No secrets; `.env.example` only.
- [x] Integration tests (2) and E2E smoke tests (5) pass.
- [x] Web, API and worker production builds pass.
- **Evidence:** `docs/reports/STAGE-1A-COMPLETION-REPORT.md`,
  `docs/evidence/stage-1a/`.

## Stage 1B — Docker environment and CI

### Locally complete ✅

- [x] Node 24.22.3 LTS pinned and compatible with Prisma 7.
- [x] Frozen install, docs validation, format, lint, typecheck, 40 unit/API,
  2 integration, 5 host E2E, builds and Prisma validation pass.
- [x] Compose configs (base/dev/test/production-like) validate.
- [x] Web/API/worker images build; linux/amd64 images also build and run.
- [x] Non-root UID/GID 1001, read-only FS, cap drop, no Docker socket.
- [x] PostgreSQL/Redis internal-only; no published DB/Redis ports.
- [x] API readiness uses real DB/Redis probes; outage degrades readiness, liveness stays.
- [x] Worker health reports lifecycle and Redis connectivity; job processing never
  claimed; `/ready` is 503 with zero jobs.
- [x] Persistence across container restarts verified; volumes are not backups.
- [x] Containerized Playwright E2E passes (5 tests).
- [x] Graceful shutdown exit code 0 for web/API/worker.
- [x] Trivy image scans 0 at all severities; Dockerfile config scan 0; SBOMs generated.
- [x] Dependency audit 0 high/critical; `--prod` 0 findings.
- [x] Missing required secrets fail Compose interpolation.
- [x] CI/security/release workflows pass actionlint locally.
- **Evidence:** `docs/reports/STAGE-1B-COMPLETION-REPORT.md`,
  `docs/evidence/stage-1b/`.

### Blocked ⛔

- [ ] GitHub private repository established and Stage 1B pushed.
- [ ] GitHub Actions executed and green.
- [ ] GHCR images published with verified digests.
- **Reason:** existing `mitayag/adcms` is public and empty; explicit owner authorization
  is required to change visibility/push. No remote, Actions run or GHCR image exists.
- **Not performed:** VM/staging/production deployment, TLS, backups, migrations,
  rollback, production secrets.

## Stage 2A — Database foundation ✅ (formally closed with advisories)

- [x] Prisma schema/migrations apply cleanly; backup/restore rollback documented and
  tested. Prisma is forward-only; no destructive down migration exists (advisory).
- [x] One-shot `adcms-migrate` service works under the `tools` profile.
- [x] Seeds are synthetic, repeatable and dev-only.
- [x] DB persistence verified (Stage 1B; schema/data survive recreation).
- [x] Runtime/migration roles enforce least privilege; app runs as `adcms_app`.
- [x] 84/84 database tests pass; containers scan clean.
- [x] Independent acceptance review completed — **ACCEPTED WITH ADVISORIES**.
- [x] Project-owner formal approval and GitHub synchronization.
- **Evidence:** `docs/evidence/stage-2a/`; `docs/reports/STAGE-2A-COMPLETION-REPORT.md`.
- **Tests:** TC-OPS-002/004/008.

## Stage 2B — Auth, RBAC, audit ✅ formally closed with advisories

- [x] Login/logout/session timeouts work; MFA for privileged.
- [x] Server-side permission enforcement; deny by default.
- [x] Branch scope enforced; cross-branch denied without permission.
- [x] Audit records authentication, authorization, user/role/branch and MFA events; patient/financial interfaces prepared.
- [x] RBAC/security tests pass (42 security checks; 84 database regression).
- [x] Independent acceptance review — **ACCEPTED WITH ADVISORIES**.
- [x] Owner formal closure — **FORMALLY CLOSED WITH ADVISORIES**.
- **Evidence:** `docs/evidence/stage-2b/`, `docs/evidence/stage-2b-closure/`;
  reports `docs/reports/STAGE-2B-COMPLETION-REPORT.md`,
  `docs/reports/STAGE-2B-ACCEPTANCE-REVIEW.md`,
  `docs/reports/STAGE-2B-FORMAL-CLOSURE-REPORT.md`.
- **Tests:** TC-AUTH-001…005, TC-RBAC-001…004, TC-BRANCH-003/004, TC-AUD-001/003/004.

## Stage 2C — Branding and shell

- [ ] Branded responsive shell with sidebar/header/branch selector/user menu.
- [ ] Official logo used unmodified.
- [ ] Keyboard accessible; all states implemented.
- [ ] UI tests pass.
- **Evidence:** screenshots (synthetic), test results; report.
- **Tests:** TC-UI-001…004, TC-BRAND-001.

## Stage 3A — Branches

- [ ] Branch CRUD/activation; hours/holidays; staff/dentist assignment.
- [ ] Deactivation blocks new work, preserves history.
- [ ] Branch isolation holds.
- **Tests:** TC-BRANCH-001/002/005.

## Stage 3B — Patients

- [ ] Registration with immutable unique identifier; duplicate flags; no auto-merge.
- [ ] Cross-branch search respects permissions.
- [ ] Documents protected; audit complete.
- **Tests:** TC-PAT-001…007, TC-BRANCH-007, TC-SEC-003/007.

## Stage 3C — Dentists

- [ ] Profiles, branches, schedules, breaks/leaves, specializations, eligibility.
- [ ] Availability data accurate across time zones.
- **Tests:** TC-DENT-001/002/005.

## Stage 4A — Scheduling engine and calendar

- [ ] Availability accurate from all constraints.
- [ ] Exclusion constraint prevents overlap; concurrent tests pass on real PostgreSQL.
- [ ] Half-open adjacency allowed; cross-branch conflicts prevented.
- [ ] Calendar shows statuses with text+icon.
- **Tests:** TC-APPT-001…005/008, TC-DENT-003/004/006.

## Stage 4B — Reservation workflow

- [ ] Reservation creation, confirmation queue, confirm/reject.
- [ ] Status machine enforces valid transitions; history complete.
- [ ] Appointment/payment/refund statuses remain separate.
- **Tests:** TC-RES-001/002, TC-APPT-006, TC-UI-004.

## Stage 4C — Fees, reschedule, cancellation

- [ ] Fee recording and deduction linkage.
- [ ] Refunds authorized and bounded; expiration releases holds safely.
- [ ] Deposit cannot be double-applied; refunded deposit ineligible.
- [ ] Reschedule rechecks availability and preserves history.
- **Tests:** TC-RES-003…010.

## Stage 5A — Services and pricing

- [ ] Catalog, categories, durations, fees; branch pricing/availability.
- [ ] Price resolution per branch/date correct; deactivation safe.
- **Tests:** TC-SVC-001…005, TC-BRAND-002/003.

## Stage 5B — Billing

- [ ] Itemized invoices; multiple services; price snapshots immutable.
- [ ] Exact totals; issue/void controlled.
- **Tests:** TC-BILL-001/003/004.

## Stage 5C — Payments and reconciliation

- [ ] Split/partial payments exact; idempotent posting; no duplicates.
- [ ] Append-only ledger; reversals linked; refunds bounded/authorized.
- [ ] Balances reconcile; acknowledgments generated (not tax invoices).
- **Tests:** TC-PAY-001…008, TC-RES-005/006/008/009, TC-BILL-002, TC-AUD-002.

## Stage 6 — HMO

- [ ] Providers/memberships/LOAs/claims/receivables/settlements.
- [ ] Coverage is receivable until settlement; settlements reconcile.
- [ ] Rejected claims do not auto-become patient debt.
- **Tests:** TC-HMO-001…006.

## Stage 7 — Reporting

- [ ] All reports exist and reconcile to ledger; branch/consolidated scope correct.
- [ ] Exports work; performance acceptable.
- **Tests:** TC-RPT-001…010, TC-BRANCH-006.

## Stage 8 — Patient portal (PROPOSED)

- [ ] **Not accepted/implemented unless the owner approves a separate scope.**
- If approved: dedicated security/privacy design, consent, and portal tests required.

## Stage 9 — Integration, security and release validation

- [ ] Full test suite executes; no failing/skipped critical tests.
- [ ] Security plan executed; no open high/critical findings without approved exception.
- [ ] Accessibility audit passes; performance sanity checks pass.
- [ ] Release checklist complete; RC built and versioned.
- **Evidence:** full results; report.

## Stage 10 — Staging and UAT

- [ ] Staging deployed with production-like config; HTTPS; synthetic data.
- [ ] UAT sign-off; no open SEV-1/2.
- [ ] Migration and restore drills pass.
- **Evidence:** UAT sign-off; drill results; report.

## Stage 11 — Production deployment

- [ ] Explicit owner approval recorded.
- [ ] HTTPS enforced; DB/Redis internal; secrets from store.
- [ ] Migrations applied via controlled job; health checks pass.
- [ ] Backups configured and a restore verified.
- [ ] Post-deployment verification passes; rollback tested.
- [ ] Release `1.0.0` tagged; completion report submitted.
- **Evidence:** deployment log, verification, backup/restore evidence; report.
