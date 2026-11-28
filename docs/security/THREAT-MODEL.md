# Threat Model

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Method:** STRIDE-informed, asset/actor/trust-boundary analysis with abuse cases
**Related:** `SECURITY-REQUIREMENTS.md`, `RBAC-MATRIX.md`, `../architecture/SYSTEM-ARCHITECTURE.md`, `DATA-CLASSIFICATION.md`

> This is a design-time model. It must be revisited at each stage that changes trust
> boundaries, data flows, or external integrations.

---

## 1. Assets

| Asset | Classification | Why it matters |
| --- | --- | --- |
| Patient identity and demographics | Sensitive (PII) | Privacy, identity integrity |
| Medical history / clinical notes | Sensitive (PHI) | Privacy, safety |
| Patient documents | Sensitive (PHI) | Privacy, legal |
| Appointments and schedules | Confidential | Operations, fairness, conflict prevention |
| Reservation fees | Confidential (financial) | Fraud, reconciliation |
| Invoices, payments, refunds | Confidential (financial) | Financial integrity, disputes |
| HMO claims/receivables/settlements | Confidential (financial) | Revenue, compliance |
| Credentials, sessions, MFA secrets | Sensitive (secrets) | Account takeover |
| Audit logs | Sensitive (metadata) | Accountability, investigation |
| Backups | Sensitive | Ransomware/exfiltration target |
| CI/CD pipeline and secrets | Sensitive | Supply-chain compromise |
| Availability of the system | — | Clinical operations |

---

## 2. Actors

| Actor | Capability | Trust |
| --- | --- | --- |
| Legitimate staff (by role) | Authorized operations within branch scope | Authenticated, authorized |
| Malicious/compromised insider | Valid credentials, possibly elevated | Low trust after compromise |
| External attacker | No credentials; network/API access to exposed surface | Untrusted |
| Compromised dependency/image | Code execution in build/runtime | Untrusted supply chain |
| Curious patient (future portal) | Own-record access only | Authenticated, narrowly scoped |
| Automated scanner/bot | Credential stuffing, scraping | Untrusted |

---

## 3. Trust boundaries

```mermaid
flowchart LR
    A[Internet / staff browser] -->|TLS| B[Reverse proxy]
    B --> C[Next.js web]
    C --> D[NestJS API]
    D --> E[(PostgreSQL)]
    D --> F[(Redis)]
    D --> G[[Document storage]]
    H[Worker] --> E
    H --> F
    H --> G
    I[CI/CD] -->|images| J[GHCR]
    J -->|deploy| B
    K[HMO / future providers] -.->|future| D
```

Boundaries: browser↔proxy, proxy↔apps, apps↔DB/Redis/storage, worker↔state, CI↔GHCR↔
VM, future external providers. Each boundary requires authentication, authorization,
validation and logging.

---

## 4. Threat catalog

Each entry: scenario, impact, likelihood, STRIDE, controls, residual risk, verification.

### T-01 Unauthorized patient record access
- **Scenario:** A staff member browses or queries records outside their need-to-know.
- **Impact:** Privacy breach, regulatory exposure. **Likelihood:** Medium.
- **STRIDE:** Information Disclosure / Elevation.
- **Controls:** SEC-08–13, RBAC, branch scope, object-level authorization, audit SEC-33,
  least privilege, clinical/financial separation.
- **Residual:** Low–Medium; monitoring and periodic access review required.
- **Tests:** TC-RBAC-001/002, TC-BRANCH-003/004, TC-AUD-001, TC-SEC-001/002.

### T-02 Cross-branch authorization bypass
- **Scenario:** Client supplies another branch's `branchId` or object ID.
- **Impact:** Cross-branch data exposure/mutation. **Likelihood:** Medium.
- **STRIDE:** Elevation / Tampering.
- **Controls:** SEC-09/10, session-derived scope, repository assertions, DB constraints.
- **Residual:** Low. **Tests:** TC-BRANCH-003/004, TC-SEC-002.

### T-03 Insecure direct object reference (IDOR)
- **Scenario:** Enumerating IDs to read/modify invoices, documents, appointments.
- **Impact:** Data exposure, financial fraud. **Likelihood:** High if unchecked.
- **STRIDE:** Elevation / Information Disclosure.
- **Controls:** Object-level authorization, UUIDs (not sole control), audit, deny by
  default.
- **Residual:** Low. **Tests:** TC-SEC-002, TC-SEC-007.

### T-04 Appointment double booking
- **Scenario:** Concurrent requests or retries create overlapping appointments.
- **Impact:** Operational harm, trust loss. **Likelihood:** Medium under concurrency.
- **STRIDE:** Tampering / DoS.
- **Controls:** PostgreSQL exclusion constraint, transactions, 409 mapping, mandatory
  concurrency tests (SEC not UI-only).
- **Residual:** Very low. **Tests:** TC-APPT-003/004/005, TC-DENT-003.

### T-05 Reservation fee fraud
- **Scenario:** Deposit marked paid without funds; fee reused; refunded then deducted.
- **Impact:** Revenue loss. **Likelihood:** Medium (insider).
- **STRIDE:** Tampering / Repudiation.
- **Controls:** Fee state machine, payment reference, single-use application
  (`reservation_fee_id` UNIQUE), refunded-deposit ineligibility, authorization,
  audit.
- **Residual:** Low–Medium; requires reconciliation review.
- **Tests:** TC-RES-004/005/006/007/008/009.

### T-06 Duplicate payment processing
- **Scenario:** Network retry or double-click posts a payment twice.
- **Impact:** Overstatement, reconciliation errors. **Likelihood:** Medium.
- **STRIDE:** Tampering.
- **Controls:** Idempotency keys (SEC/BR-FIN-06), unique constraints, transactional
  posting.
- **Residual:** Low. **Tests:** TC-PAY-003, TC-PAY-008.

### T-07 Unauthorized refunds
- **Scenario:** Staff issues refunds beyond authority or to wrong destination.
- **Impact:** Financial loss. **Likelihood:** Medium (insider).
- **STRIDE:** Elevation / Tampering.
- **Controls:** Separate refund permission, approval step, eligible-balance bound,
  approval limits, audit, separation of duties.
- **Residual:** Medium; periodic reconciliation and exception reports.
- **Tests:** TC-RES-008/009, TC-BILL-002, TC-SEC-001.

### T-08 Financial transaction tampering
- **Scenario:** Directly updating/deleting posted payments or invoices.
- **Impact:** Fraud, audit failure. **Likelihood:** Low–Medium.
- **STRIDE:** Tampering / Repudiation.
- **Controls:** Append-only ledger, DB privileges/triggers, corrections via linked
  reversal, audit, immutable snapshots.
- **Residual:** Low. **Tests:** TC-PAY-004/007, TC-AUD-002/003.

### T-09 Malicious document upload
- **Scenario:** Upload executable/polyglot/oversized files or path traversal.
- **Impact:** Malware, RCE, storage abuse. **Likelihood:** Medium.
- **STRIDE:** Tampering / Elevation.
- **Controls:** Type/size validation, randomized names, storage outside web root,
  non-executable serving, authenticated download, optional malware scan.
- **Residual:** Low–Medium. **Tests:** TC-PAT-006, TC-SEC-003/007.

### T-10 Compromised administrative account
- **Scenario:** Phished/reused password on a privileged account.
- **Impact:** Full compromise. **Likelihood:** Medium.
- **STRIDE:** Spoofing / Elevation.
- **Controls:** MFA (TOTP), strong hashing, rate limiting, session revocation, audit,
  least privilege, separate admin accounts.
- **Residual:** Medium; monitor anomalous admin activity.
- **Tests:** TC-AUTH-001/002/003/004, TC-RBAC-004, TC-SEC-001/006.

### T-11 Credential leakage
- **Scenario:** Secrets in repo, logs, images, or CI output.
- **Impact:** Unauthorized access. **Likelihood:** Medium.
- **STRIDE:** Information Disclosure.
- **Controls:** Secret scanning, secret store, log redaction, no secrets in code,
  least-privilege tokens, rotation.
- **Residual:** Low. **Tests:** TC-OPS-007, TC-AUD-004.

### T-12 CI/CD compromise
- **Scenario:** Malicious PR/dependency modifies pipeline or exfiltrates secrets.
- **Impact:** Supply-chain compromise, deployment of malicious image.
- **Likelihood:** Medium. **STRIDE:** Tampering / Elevation.
- **Controls:** No secrets to untrusted PRs, pinned actions/images, least-privilege
  tokens, branch protection, manual production approval, immutable digests, scans.
- **Residual:** Low–Medium. **Tests:** TC-OPS-008/010/013/014.

### T-13 Ransomware
- **Scenario:** Encryption of VM/volumes/backups.
- **Impact:** Data loss, outage. **Likelihood:** Low–Medium.
- **STRIDE:** DoS / Tampering.
- **Controls:** Offline/off-site encrypted backups, least privilege, patching, network
  isolation, restore drills, immutable backup retention.
- **Residual:** Medium; recoverability is the key control.
- **Tests:** TC-OPS-003, TC-OPS-005/009.

### T-14 Database and backup exposure
- **Scenario:** Public DB port or unencrypted/leaked backup.
- **Impact:** Mass data breach. **Likelihood:** Low if misconfigured.
- **STRIDE:** Information Disclosure.
- **Controls:** Internal networks only, no public ports, encrypted backups, access
  control, secret store, audit.
- **Residual:** Low. **Tests:** TC-OPS-006/007, TC-OPS-003.

### T-15 Session hijacking / CSRF
- **Scenario:** Stolen cookie or forged state-changing request.
- **Impact:** Account abuse. **Likelihood:** Low–Medium.
- **STRIDE:** Spoofing / Tampering.
- **Controls:** HttpOnly/Secure/SameSite cookies, CSRF tokens, timeouts, revocation,
  re-auth for high-risk actions.
- **Residual:** Low. **Tests:** TC-AUTH-003/004, TC-SEC-004.

### T-16 Injection (SQLi/XSS)
- **Scenario:** Malicious input reaches queries or output.
- **Impact:** Data breach, defacement. **Likelihood:** Low with ORM/framework.
- **STRIDE:** Tampering / Information Disclosure.
- **Controls:** Parameterized queries, output encoding, CSP, validation, tests.
- **Residual:** Low. **Tests:** TC-SEC-005.

### T-17 Denial of service / scraping
- **Scenario:** Brute force, expensive searches, report abuse.
- **Impact:** Outage, enumeration. **Likelihood:** Medium.
- **STRIDE:** DoS.
- **Controls:** Rate limiting, pagination limits, query allow-lists, resource limits,
  monitoring.
- **Residual:** Medium. **Tests:** TC-AUTH-002, TC-SEC-006.

### T-18 Insider repudiation
- **Scenario:** A staff member denies a financial/clinical action.
- **Impact:** Disputes, fraud. **Likelihood:** Low–Medium.
- **STRIDE:** Repudiation.
- **Controls:** Immutable audit with actor/time/branch, append-only records.
- **Residual:** Low. **Tests:** TC-AUD-001/002/003.

### T-19 Future external integration abuse (reminders/payments/HMO)
- **Scenario:** Forged webhooks, PHI leakage to third party.
- **Impact:** Fraud, privacy breach. **Likelihood:** N/A in 1.0 (not implemented).
- **STRIDE:** Spoofing / Information Disclosure.
- **Controls:** Adapter isolation, webhook signature verification, consent, data
  minimization, vendor review (required before implementation).
- **Residual:** Deferred with scope.

---

## 5. Risk summary

| Severity | Threats |
| --- | --- |
| High attention | T-05, T-07, T-13, T-17 |
| Medium | T-01, T-02, T-10, T-11, T-12, T-19 |
| Low (with controls) | T-03, T-04, T-06, T-08, T-09, T-14, T-15, T-16, T-18 |

Residual risks are tracked in `../RISK-REGISTER.md`. Any change to controls requires
updating this model and the associated security tests.

---

## 6. Abuse-case testing

Abuse cases are realized as negative tests in `../testing/SECURITY-TEST-PLAN.md` and
`tests/security`. Passing tests must prove denial, not merely the absence of a UI
affordance.
