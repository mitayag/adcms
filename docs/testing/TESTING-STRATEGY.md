# Testing Strategy

**Project:** ADCMS
**Status:** Baseline (Stage 0). **No tests have been executed; the inventory is planned.**
**Related:** `TEST-CASE-INVENTORY.md`, `ACCEPTANCE-TEST-PLAN.md`, `SECURITY-TEST-PLAN.md`, `../development/DEFINITION-OF-DONE.md`, `../requirements/RTM.md`

---

## 1. Objectives

1. Prove each requirement with evidence (code + passing test).
2. Protect the two hardest invariants: **no double booking** and **financial
   integrity**.
3. Prove authorization and branch isolation on the negative path.
4. Verify operational readiness (containers, persistence, backup/restore, migration,
   rollback).
5. Keep tests deterministic, isolated and based on synthetic data.

---

## 2. Test levels

| Level | Purpose | Framework | Environment |
| --- | --- | --- | --- |
| Unit | Pure domain rules: availability, pricing, transitions, refund math | Jest (api/worker), Vitest (web/packages) | In-process |
| Integration | API + real PostgreSQL: constraints, transactions, RBAC, branch scope | Jest + Testcontainers/Compose | Containerized PostgreSQL |
| E2E | Critical staff journeys in a composed stack | Playwright | Docker Compose |
| Security | Negative-path abuse cases (IDOR, cross-branch, uploads, rate limits) | Jest/Playwright/HTTP | Isolated test stack |
| Operational | Containers, persistence, backups, migration, rollback | Shell/Compose scripts | Staging/test |
| Acceptance | Business scenarios and UAT | Manual + Playwright | Staging |

---

## 3. Test pyramid and coverage targets

- Many unit tests for pure rules; focused integration tests for invariants; a small,
  high-value E2E suite for critical journeys.
- Target (to be ratified in Stage 1): ≥ 80% line/branch coverage on API domain
  services; 100% of documented invariants covered by explicit tests.
- Coverage is a guide, not a substitute for invariant tests.

### Invariant-critical tests (must be real DB, never mocked)

| Invariant | Test cases |
| --- | --- |
| No dentist overlap under concurrency | TC-APPT-003/004/005 |
| Payment idempotency / no duplicates | TC-PAY-003 |
| Deposit single-use | TC-RES-006 |
| Refund bound + authorization | TC-RES-008/009 |
| Append-only financial records | TC-PAY-004/007 |
| Exact decimal arithmetic | TC-PAY-008 |
| Branch isolation / IDOR | TC-BRANCH-003/004, TC-SEC-002 |
| Audit completeness | TC-AUD-001/002/003 |

---

## 4. Test data

- **Synthetic only.** No real patient data in code, fixtures, seeds, logs, screenshots
  or prompts.
- Factories/builders generate consistent patients, appointments, invoices, payments and
  HMO claims.
- Each test resets state; no cross-test coupling; no reliance on execution order.
- Time is controlled with an injected `Clock` for expiry/retention tests.
- Seeded reference data: the six service categories, roles/permissions, one or two
  synthetic branches.

---

## 5. Determinism and isolation

- No arbitrary sleeps; wait on conditions.
- Unique idempotency keys per test run.
- Isolated databases/schemas per suite where feasible.
- Parallel-safe tests; lock-sensitive tests run in a controlled worker.
- Flaky tests are fixed, not skipped. Any quarantine requires owner approval and an
  issue.

---

## 6. Concurrency testing

- Fire N concurrent requests for the same dentist/slot against real PostgreSQL.
- Assert exactly one succeeds and others receive `409`.
- Test adjacent slots (half-open) do not false-conflict.
- Test cross-branch overlap rejection.
- Repeat under CI to catch race regressions.

---

## 7. Financial testing

- Property-style checks for totals and allocations.
- Exact decimal assertions (no tolerance floats).
- Idempotent retry returns the original record.
- Immutability: direct update/delete rejected; reversal creates a new linked record.
- Deposit applied once; refunded deposit ineligible; refund bounded by eligible
  balance.
- HMO coverage excluded from cash until settlement; settlement allocation reconciles.

---

## 8. Security testing

- Negative tests prove denial, not just absence of UI.
- Scenarios: auth bypass, RBAC bypass, IDOR, cross-branch access, CSRF, XSS/SQLi,
  rate limiting, malicious uploads, document download authorization, secret leakage,
  audit immutability.
- See `SECURITY-TEST-PLAN.md` and `tests/security`.

---

## 9. UI, accessibility and responsiveness

- Playwright for critical journeys and state handling.
- Automated accessibility checks (e.g., axe) on key screens; manual keyboard pass.
- Responsive checks at desktop/tablet/mobile widths.
- Status conveyed by text + icon, not color alone.
- Destructive/financial confirmations verified.

---

## 10. Operational testing

- Compose startup and health checks.
- Persistence across container recreation.
- Backup + restore verification (encrypted backups).
- Migration forward and rollback against a restored snapshot.
- Deployment rollback to a prior immutable image.
- DB/Redis not publicly exposed; secrets not in source.
- Post-deployment verification.

---

## 11. Environments

| Environment | Use |
| --- | --- |
| Local | Unit/integration/E2E during development |
| CI | Format/lint/typecheck/unit/integration/security scans; E2E on PR/nightly |
| Staging | Operational drills, UAT, restore/rollback rehearsals |
| Production | Post-deployment verification only (no synthetic test data mutations) |

---

## 12. Traceability and reporting

- Every test maps to requirement ID(s) and a `TC-*` ID in `TEST-CASE-INVENTORY.md`.
- Execution results are recorded per stage in the stage report and reflected in the
  RTM.
- Reports include the actual commands and outcomes; failures are reported honestly.
- A requirement moves to `VERIFIED` only with executed, passing evidence.

---

## 13. CI gates

- Required: format, lint, typecheck, unit, integration, secret scan, dependency scan.
- E2E: required before release; optional on draft PRs.
- Container scan: required before image publication.
- No merge with failing required checks; no test weakening to pass.

---

## 14. Entry/exit criteria (per stage)

**Entry:** authorized stage, environment available, synthetic data seeded, prior stage
accepted.

**Exit:** stage test subset executed and green (or documented exceptions approved),
results recorded, RTM updated, report submitted.
