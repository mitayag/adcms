# Acceptance Test Plan

**Project:** ADCMS
**Status:** Baseline (Stage 0). Acceptance testing occurs in Stage 10 (staging/UAT).
**Related:** `TESTING-STRATEGY.md`, `TEST-CASE-INVENTORY.md`, `../development/STAGE-ACCEPTANCE-CRITERIA.md`

---

## 1. Purpose

Define how the project owner, clinic staff and QA verify that Release 1.0 meets the
approved requirements in a production-like staging environment with synthetic data.

---

## 2. Scope

In scope: multi-branch operations, patient management, dentist/availability,
appointment scheduling and conflict prevention, reservation workflow and fees, services
and pricing, billing and payments, refunds, HMO, reporting, security/audit, and
operational readiness (backup/restore, migration, rollback).

Out of scope: patient portal and proposed enhancements (FR-036, FR-076–FR-080), which
are deferred.

---

## 3. Roles

| Role | Responsibility |
| --- | --- |
| Test coordinator | Schedules, tracks, reports |
| Business owner | Defines acceptance, signs off |
| Clinic users (secretary, branch admin, dentist) | Execute realistic journeys |
| QA engineer | Executes scripted cases, records evidence |
| Security reviewer | Confirms security acceptance |
| Operations engineer | Runs operational drills |

---

## 4. Environment and data

- Staging deployed with production-like configuration and HTTPS.
- Synthetic branches, users, patients, services, invoices, payments and claims.
- Test accounts per role with known credentials stored outside the repo.
- No real patient data.

---

## 5. Acceptance scenarios

| ID | Scenario | Requirements | Roles | Expected |
| --- | --- | --- | --- | --- |
| UAT-01 | Login, MFA for privileged, logout/session timeout | NFR-004/005/006 | Admin | Secure access works |
| UAT-02 | Create branch, hours, holiday; assign staff | FR-003/004/005 | Admin | Branch configured |
| UAT-03 | Register patient; duplicate warning; search cross-branch | FR-009/010/011 | Secretary | One identity, flagged duplicate |
| UAT-04 | Update patient; upload/download document; audit entry | FR-012/015/016 | Secretary | Changes audited, document protected |
| UAT-05 | Configure dentist schedule, break, leave | FR-019/020 | Branch Admin | Availability reflects constraints |
| UAT-06 | Create reservation; slot held; fee recorded | FR-024/025/030 | Secretary | Hold + fee recorded |
| UAT-07 | Secretary confirms; conflict attempt at another branch rejected | FR-028/029 | Secretary | Confirm works; conflict blocked |
| UAT-08 | Concurrent double-book attempt rejected | FR-028, NFR-013 | QA | Exactly one succeeds |
| UAT-09 | Reschedule and cancel; history preserved | FR-033/034 | Secretary | History intact, availability rechecked |
| UAT-10 | Expire unpaid reservation; hold released | FR-035 | QA/worker | Status EXPIRED, slot free |
| UAT-11 | Create service and branch price; duration; fee | FR-037/039/040/041 | Branch Admin | Pricing resolves correctly |
| UAT-12 | Generate itemized bill; apply deposit once | FR-043/044/045 | Secretary | Deposit applied exactly once |
| UAT-13 | Split payment; partial payment; balance updates | FR-047/048/049 | Secretary | Exact balances |
| UAT-14 | Duplicate payment submission is idempotent | NFR-014 | QA | One payment posted |
| UAT-15 | Request refund exceeding balance rejected; authorized refund works | FR-050/054 | Owner | Bounds and approval enforced |
| UAT-16 | HMO claim as receivable; partial/full settlement | FR-059/060 | Secretary/Owner | Receivable reconciles; cash only on settlement |
| UAT-17 | Reports: daily appointments, collections, consolidated | FR-062/063/070 | Owner | Reconcile to ledger |
| UAT-18 | Branch user cannot access other branch; cross-branch permission works | FR-008, NFR-003 | QA | Denied / allowed as designed |
| UAT-19 | Audit logs capture patient and financial actions | FR-016, NFR-007/008 | Admin | Append-only evidence |
| UAT-20 | Backup and restore drill | NFR-009/010/028 | Operations | Data restored and verified |
| UAT-21 | Migration and rollback drill | NFR-026 | Operations | Forward/backward works |
| UAT-22 | Accessibility and responsive checks | NFR-012 | QA | Keyboard/responsive pass |

---

## 6. Entry criteria

- Stage 9 release candidate validated.
- Staging deployed with approved images; health checks pass.
- Synthetic data seeded; test accounts available.
- Test cases mapped to requirements.

## 7. Exit criteria

- All UAT scenarios executed with recorded evidence.
- No open SEV-1/SEV-2 defects; other defects triaged with owner acceptance.
- Operational drills pass (backup/restore, migration/rollback).
- Business owner signs off.
- Defects/limitations documented in the Stage 10 report.

---

## 8. Defect severity

| Severity | Definition | Handling |
| --- | --- | --- |
| SEV-1 | Data loss, security breach, financial corruption, outage | Block release |
| SEV-2 | Major function broken, workaround absent | Block release |
| SEV-3 | Minor function, workaround exists | Fix or owner-accept |
| SEV-4 | Cosmetic/usability | Backlog |

---

## 9. Evidence and sign-off

Record for each scenario: ID, date, environment, tester, steps, expected/actual,
pass/fail, evidence (screenshot/log — synthetic only), defect link.

Sign-off block:

```
Release: 1.0.0
Environment: staging (<commit/digest>)
UAT result: PASS / PASS WITH ADVISORIES / FAIL
Open SEV-1/2 defects: none
Accepted advisories: <list>
Business owner: __________________  Date: __________
QA lead: _________________________  Date: __________
```
