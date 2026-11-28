# Security Test Plan

**Project:** ADCMS
**Status:** Baseline (Stage 0). Security tests are executed in Stage 9 (and per stage for
new surface). **None have been executed yet.**
**Related:** `../security/SECURITY-REQUIREMENTS.md`, `../security/THREAT-MODEL.md`, `../security/RBAC-MATRIX.md`, `TEST-CASE-INVENTORY.md`

---

## 1. Objective

Verify that security controls deny unauthorized behavior and protect patient and
financial data. Tests must prove **denial**, not merely the absence of a UI affordance.

---

## 2. Rules of engagement

- Test only ADCMS environments owned by the project; **never** production with real
  data.
- Use synthetic data only.
- Do not perform destructive load or denial-of-service testing on shared environments
  without approval.
- Report findings responsibly; do not exfiltrate data.
- An approved, time-bounded exception is required to accept any high/critical finding.

---

## 3. Scope

Authentication, session management, MFA, RBAC, branch isolation, IDOR, CSRF, XSS,
SQLi, rate limiting, file upload/download, audit integrity, secrets exposure,
dependency/container vulnerabilities, and deployment exposure (DB/Redis, TLS).

Out of scope: third-party systems not owned by ADCMS; future integrations (not
implemented in 1.0).

---

## 4. Test matrix

| ID | Area | Technique | Requirement | Threat |
| --- | --- | --- | --- | --- |
| ST-01 | Valid/invalid login, lockout | Manual/automated HTTP | NFR-004/011 | T-10 |
| ST-02 | Session timeout, logout revocation, cookie flags | HTTP inspection | NFR-006 | T-15 |
| ST-03 | MFA for privileged roles | Manual/automated | NFR-005 | T-10 |
| ST-04 | RBAC enforcement bypass | Forced browsing, direct API calls | NFR-002 | T-01/T-10 |
| ST-05 | Branch isolation / cross-branch | Tamper branchId, object IDs | NFR-003 | T-02 |
| ST-06 | IDOR on invoices/documents/appointments | ID enumeration | NFR-002 | T-03 |
| ST-07 | CSRF on state-changing endpoints | Forged requests | NFR-011 | T-15 |
| ST-08 | XSS (stored/reflected) | Payload injection | NFR-011 | T-16 |
| ST-09 | SQL injection | Injection strings | NFR-011 | T-16 |
| ST-10 | Brute force/credential stuffing/rate limiting | Automated attempts | NFR-011 | T-17 |
| ST-11 | Malicious uploads (type/size/polyglot/path) | Crafted files | FR-015/NFR-011 | T-09 |
| ST-12 | Document download authorization | Direct URL/IDOR | FR-015 | T-09/T-03 |
| ST-13 | Secrets in repo/logs/images | Secret scanning, log review | NFR-030 | T-11 |
| ST-14 | Audit immutability and PHI minimization | Inspection/attempted tamper | NFR-007/008 | T-18 |
| ST-15 | Financial tampering (update/delete posted) | Direct API/DB attempts | NFR-014 | T-08 |
| ST-16 | Duplicate payment/idempotency abuse | Replay/retry | NFR-014 | T-06 |
| ST-17 | Unauthorized refund/adjustment | Privilege checks | FR-054 | T-07 |
| ST-18 | DB/Redis exposure | Port scan from outside network | NFR-017 | T-14 |
| ST-19 | TLS/headers | TLS scan/header inspection | NFR-001/011 | T-14 |
| ST-20 | Dependency/container vulnerabilities | Scanners | NFR-031 | T-12 |
| ST-21 | Backup exposure | Access review | NFR-009/030 | T-14 |
| ST-22 | CI/CD secret exposure to PRs | Pipeline review | NFR-029/030 | T-12 |

---

## 5. Mapping to detailed test cases

| Test plan item | Detailed cases |
| --- | --- |
| ST-01…03 | TC-AUTH-001…005, TC-RBAC-004 |
| ST-04 | TC-RBAC-001/002/003, TC-SEC-001 |
| ST-05 | TC-BRANCH-003/004, TC-SEC-002 |
| ST-06 | TC-SEC-002/007 |
| ST-07 | TC-SEC-004 |
| ST-08/09 | TC-SEC-005 |
| ST-10 | TC-AUTH-002, TC-SEC-006 |
| ST-11/12 | TC-PAT-006, TC-SEC-003/007 |
| ST-13 | TC-OPS-007 |
| ST-14 | TC-AUD-001/002/003/004 |
| ST-15 | TC-PAY-004/007 |
| ST-16 | TC-PAY-003 |
| ST-17 | TC-RES-009, TC-BILL-002 |
| ST-18 | TC-OPS-006 |
| ST-19 | TC-OPS-011 |
| ST-20 | TC-OPS-008 |
| ST-21/22 | TC-OPS-003/010/014 |

---

## 6. Severity and remediation

| Severity | Criteria | Action |
| --- | --- | --- |
| Critical | Auth bypass, mass PHI exposure, financial corruption | Block release; immediate fix |
| High | Limited data exposure, privilege escalation, unauthorized refund | Block release unless approved exception |
| Medium | Defense-in-depth gap, information leak | Fix before release or owner-accept |
| Low | Best-practice gap | Backlog |

Each finding records: ID, description, reproduction, impact, affected requirements,
evidence, severity, owner, remediation, retest result.

---

## 7. Tools

- HTTP interception (browser devtools/proxy), scripted HTTP clients.
- Playwright for authenticated negative-path flows.
- Secret scanning, dependency and container scanners in CI.
- Accessibility and header/TLS scanners.
- No tool may exfiltrate data or attack non-owned systems.

---

## 8. Entry/exit criteria

**Entry:** authorized environment with synthetic data and test accounts; stable build.

**Exit:** all mapped security tests executed; no open Critical/High without an
approved exception; results recorded in the Stage 9 report and RTM; retests complete.
