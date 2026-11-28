# Risk Register

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `../requirements/OPEN-QUESTIONS.md`, `../security/THREAT-MODEL.md`, `PROJECT-STATUS.md`

Scoring: Likelihood (L) and Impact (I) each 1–5; Score = L×I. Bands: Low 1–6,
Medium 7–12, High 13–19, Critical 20–25. Owner and review date recorded. Risks are
revisited each stage.

---

## 1. Active risks

| ID | Risk | Category | L | I | Score | Mitigation | Owner | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-01 | Double booking under concurrency corrupts scheduling | Technical | 2 | 5 | 10 | DB exclusion constraint; mandatory concurrency tests (TC-APPT-003) | Architect | Mitigated by design |
| R-02 | Financial integrity defects (duplicate payments, double-applied deposits, over-refunds) | Financial | 3 | 5 | 15 | Append-only ledger, idempotency, unique deposit application, bounded refunds, tests | Architect | Open |
| R-03 | Cross-branch authorization bypass / IDOR | Security | 3 | 5 | 15 | Branch scope guards, object-level authz, negative tests, review | Security Lead | Open |
| R-04 | PHI exposure via logs/errors/exports | Privacy | 3 | 5 | 15 | Redaction, audit without payloads, classification, synthetic data | Privacy Lead | Open |
| R-05 | Business policy values unresolved (fees, holds, refunds, retention) | Requirements | 4 | 3 | 12 | Configurable settings; defaults only; open questions tracked | Owner | Open |
| R-06 | Scope creep into proposed features (reminders, portal, installments) | Scope | 3 | 3 | 9 | PROPOSED status; stage discipline; owner approval | Owner | Open |
| R-07 | Dependency/tooling version drift or vulnerable packages | Supply chain | 3 | 4 | 12 | Pin versions Stage 1; scans; update policy | Eng Lead | Open |
| R-08 | Schedule slippage due to breadth (114 requirements) | Schedule | 3 | 4 | 12 | Incremental stages; MoSCoW; defer proposed items | Owner | Open |
| R-09 | Single-VM failure (no HA) | Operational | 3 | 4 | 12 | Backups, restore drills, DR plan; consider standby later | Operations | Open |
| R-10 | Ransomware / backup loss | Security/Ops | 2 | 5 | 10 | Encrypted off-site backups, least privilege, restore drills | Operations | Open |
| R-11 | Migration failure or destructive migration | Technical | 2 | 4 | 8 | Additive-first, rollback notes, pre-migration backup, staging drills | Eng Lead | Open |
| R-12 | Privacy/legal non-compliance (RA 10173) | Compliance | 3 | 5 | 15 | Privacy program, DPIA, legal review, retention policy | Owner/legal | Open |
| R-13 | Admin account compromise | Security | 3 | 5 | 15 | MFA, strong hashing, rate limits, least privilege, monitoring | Security Lead | Open |
| R-14 | CI/CD compromise or secret leak | Security | 2 | 5 | 10 | No secrets to PRs, pinned actions, approvals, scans | Eng Lead | Open |
| R-15 | Accessibility/usability gaps for clinic staff | Usability | 3 | 2 | 6 | WCAG AA target, keyboard tests, UAT | QA | Open |
| R-16 | Report definitions don't match clinic expectations | Requirements | 3 | 3 | 9 | UAT, open questions, configurable filters | Owner | Open |
| R-17 | Timezone/scheduling errors (Asia/Manila, DST-free but explicit) | Technical | 2 | 3 | 6 | UTC storage, injected clock, timezone tests | Eng Lead | Open |
| R-18 | HMO claim handling mismatches provider process | Integration | 3 | 3 | 9 | Configurable statuses, manual processing in 1.0, UAT | Owner | Open |
| R-19 | Insufficient VM capacity under load | Operational | 2 | 4 | 8 | Sizing assumption; load test; vertical scale | Operations | Open |
| R-20 | AI agent scope violation or undocumented change | Governance | 2 | 3 | 6 | AGENTS.md rules, RTM, stage gates, review | Owner | Open |
| R-21 | Documentation drift from implementation | Governance | 3 | 3 | 9 | DoD requires doc/RTM updates; CI docs checks | Eng Lead | Open |
| R-22 | Legal invoicing requirements unmet (acknowledgment vs tax invoice) | Compliance | 3 | 3 | 9 | Explicitly not tax invoice in 1.0; OQ-031 validation | Owner/legal | Open |
| R-23 | Data migration of existing patient records unsafe | Data | 2 | 4 | 8 | Not in 1.0 by default; separate assessment (OQ-032) | Owner | Open |
| R-24 | Third-party integration abuse (future reminders/payments) | Security/Privacy | 2 | 4 | 8 | Adapter isolation, vendor review, consent; deferred | Security Lead | Open |

| R-25 | Existing `mitayag/adcms` repository is public; remote push/GHCR blocked | Governance/Security | 3 | 4 | 12 | No push; require explicit owner authorization; make private before any push | Owner | Open |
| R-26 | Prisma 7 on Alpine/musl runtime may require engine/OpenSSL validation | Technical | 3 | 4 | 12 | Verify in Stage 2A; fallback to minimal Debian runtime with documented exceptions | Eng Lead | Open |
| R-27 | Runtime Alpine packages drift; `apk upgrade` changes package state at build time | Supply chain | 3 | 3 | 9 | Pin base digest, rebuild/scan in CI, record digests | Eng Lead | Open |
| R-28 | CI workflows have not executed on GitHub; local actionlint only | Delivery | 3 | 3 | 9 | Run after authorized private remote; remediate failures within stage | Eng Lead | Open |
| R-29 | Docker image labels reference pre-Stage-1B revision | Release | 2 | 2 | 4 | Rebuild images after commit with final GIT_COMMIT in release workflow | Eng Lead | Open |

---

## 2. Top risks (score ≥ 15)

- **R-02 Financial integrity** — mitigated by ADR-007 and mandatory tests.
- **R-03 Cross-branch/IDOR** — mitigated by ADR-003/008 and security tests.
- **R-04 PHI exposure** — mitigated by classification, redaction and audit design.
- **R-12 Privacy compliance** — requires legal review; not solvable by architecture.
- **R-13 Admin compromise** — mitigated by MFA and least privilege.

These require active verification in Stages 2B, 4A, 5C, 9 and 10.

---

## 3. Risk review cadence

- Review at the start and end of every stage.
- Update score/status with evidence; close only with verified mitigation.
- Escalate any High/Critical residual risk to the owner before proceeding.
- Security/privacy risks also update `security/THREAT-MODEL.md`.
