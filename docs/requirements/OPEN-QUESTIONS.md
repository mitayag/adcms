# Open Questions and Assumptions Register

**Project:** ADCMS
**Status:** Stage 0. These items do **not** block Stage 0. Business rules requiring
approval remain unresolved until validated by the project owner / clinic.
**Related:** `SCOPE-AND-PRIORITIES.md`, `BUSINESS-RULES.md`, `../RISK-REGISTER.md`

Each item records an ID, the open decision, the current assumption/proposed default,
impact if unresolved, owner and status. Assumptions are labeled **A-xx**; open
questions **OQ-xx**. "Proposed default" values are development seed values only and
are **not approved clinic policy**.

Status values: `OPEN`, `ASSUMED`, `DEFERRED`, `RESOLVED`.

---

## 1. Operations and branches

| ID | Decision needed | Proposed default / assumption | Impact | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| OQ-001 | Number and location of branches | Assume ≥1; model supports many | Branch setup, reports | Clinic owner | ASSUMED |
| OQ-002 | Clinic operating hours per branch | Assume Mon–Sat 09:00–18:00, closed 12:00–13:00 | Availability | Clinic owner | ASSUMED |
| OQ-003 | Dentist working schedules | Assume per-dentist weekly schedule, configurable | Scheduling | Clinic owner | ASSUMED |
| OQ-004 | Inter-branch travel restrictions/buffers | Assume configurable buffer, default 0 | Cross-branch booking | Clinic owner | ASSUMED |
| OQ-005 | Branch-specific service availability | Assume all active services available unless overridden | Pricing/booking | Clinic owner | ASSUMED |
| A-001 | Single Linux VM for initial production | Assume one VM, Docker Compose | Deployment | Architect | ASSUMED |
| A-002 | Initial VM sizing 4 vCPU / 8 GB / 150 GB SSD | Assumption, not verified capacity | Performance | Architect | ASSUMED |

## 2. Reservation and appointment policy

| ID | Decision needed | Proposed default / assumption | Impact | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| OQ-006 | Reservation fee amount | Configurable; dev seed ₱500 (not policy) | Financial | Clinic owner | OPEN |
| OQ-007 | Accepted reservation fee payment methods | Assume cash + recorded reference initially | Payments | Clinic owner | OPEN |
| OQ-008 | Reservation hold duration | Configurable; dev seed 24 hours | Expiry | Clinic owner | OPEN |
| OQ-009 | Cancellation deadline | Configurable; dev seed 24 hours before start | Refunds | Clinic owner | OPEN |
| OQ-010 | Refund policy | Configurable eligibility/percentage | Financial | Clinic owner | OPEN |
| OQ-011 | No-show policy | Configurable; no automatic forfeiture | Financial | Clinic owner | OPEN |
| OQ-012 | Rescheduling restrictions | Configurable count/window | Reservations | Clinic owner | OPEN |
| OQ-013 | Walk-in patient handling | Assume supported with slot override permission | Scheduling | Clinic owner | OPEN |
| OQ-014 | Emergency appointment handling | Assume authorized override with audit | Scheduling | Clinic owner | OPEN |
| OQ-015 | Appointment duration exceptions | Assume 60-min default + consecutive slots | Scheduling | Clinic owner | OPEN |
| OQ-016 | Deposit transfer between branches | Assume configurable, default disallowed | Financial | Clinic owner | OPEN |
| OQ-017 | Confirmation window before auto-expiry | Configurable; dev seed 48 hours | Expiry | Clinic owner | OPEN |
| OQ-018 | Reminder channels and timing (future) | Contract only in 1.0 | Integrations | Clinic owner | DEFERRED |

## 3. Services, pricing and HMO

| ID | Decision needed | Proposed default / assumption | Impact | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| OQ-019 | Clinic service catalog (individual services) | Six owner-provided categories; services TBD | Catalog | Clinic owner | OPEN |
| OQ-020 | Service pricing | Configurable; no prices assumed | Billing | Clinic owner | OPEN |
| OQ-021 | Accepted HMO providers | Configurable list; none assumed | HMO | Clinic owner | OPEN |
| OQ-022 | HMO claim processing procedures | Configurable; manual statuses in 1.0 | HMO | Clinic owner | OPEN |
| OQ-023 | HMO coverage/rejection handling | No auto-conversion of rejected claims to patient debt | Financial | Clinic owner | ASSUMED |
| OQ-024 | Financial approval limits (discounts/refunds/voids) | Configurable thresholds per role | Financial | Clinic owner | OPEN |
| OQ-025 | Discount rules | Configurable; authorized only | Billing | Clinic owner | OPEN |
| OQ-026 | Installment rules (proposed feature) | Deferred until scope approval | Billing | Clinic owner | DEFERRED |

## 4. Privacy, data and compliance

| ID | Decision needed | Proposed default / assumption | Impact | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| OQ-027 | Privacy notice content | Draft required before production | Compliance | Clinic owner + legal | OPEN |
| OQ-028 | Data retention periods | Configurable; legal review required | Compliance | Clinic owner + legal | OPEN |
| OQ-029 | Data subject request procedure | Documented workflow; legal review | Compliance | Clinic owner + legal | OPEN |
| OQ-030 | Breach notification procedure | Draft in incident response plan | Compliance | Clinic owner + legal | OPEN |
| OQ-031 | Applicable Philippine invoicing/tax requirements | Validate before official invoicing; 1.0 uses acknowledgments only | Compliance | Clinic owner + accountant | OPEN |
| OQ-032 | Existing patient data migration | Not in 1.0 by default; assess source/quality | Migration | Clinic owner | OPEN |

## 5. Infrastructure and release

| ID | Decision needed | Proposed default / assumption | Impact | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| OQ-033 | Production domain name | TBD; HTTPS required | Deployment | Clinic owner | OPEN |
| OQ-034 | VM hosting location/provider | TBD; Ubuntu 24.04 LTS | Deployment | Clinic owner | OPEN |
| OQ-035 | Backup retention period | Configurable; assume 30 daily + 12 monthly (not policy) | DR | Clinic owner | OPEN |
| OQ-036 | Recovery time / recovery point objectives | Pending operational approval | DR | Clinic owner | OPEN |
| OQ-037 | Patient portal scope | Deferred; separately scoped | Product | Clinic owner | DEFERRED |
| OQ-038 | Multi-factor authentication rollout | Required for privileged roles; TOTP | Security | Clinic owner | ASSUMED |
| OQ-039 | Third-party malware scanning | Optional; design for it, enable when available | Security | Architect | OPEN |
| OQ-040 | Notification/integration providers (SMS/email) | Interface only in 1.0 | Integrations | Clinic owner | DEFERRED |

---

## 6. Assumptions (architectural)

| ID | Assumption | Consequence if wrong |
| --- | --- | --- |
| A-003 | Modular monolith sufficient for 1.0 scale | Revisit via ADR if load requires services |
| A-004 | PostgreSQL exclusion constraints available | Requires PostgreSQL; alternative locking needed otherwise |
| A-005 | Session-based auth fits staff workflows | Revisit if SSO is later required |
| A-006 | Local protected storage adequate initially | S3-compatible adapter exists behind abstraction |
| A-007 | Redis/BullMQ acceptable for background jobs | Replace adapter if Redis unavailable |
| A-008 | Clinic operates in a single time zone (Asia/Manila) | Multi-timezone support would need redesign |
| A-009 | Single-currency (PHP) operations | Multi-currency would require schema changes |
| A-010 | Legal compliance requires separate review | Architecture alone is not compliance |

---

## 7. Resolution process

1. The project owner reviews this register before each stage that depends on a policy.
2. Resolved items are marked `RESOLVED` with the decision, date and approver.
3. A decision that changes approved scope triggers an update to
   `REQUIREMENTS-CHANGE-LOG.md` and, if architectural, a new/superseding ADR.
4. Unresolved items must be implemented as **configurable** with safe, documented
   development defaults — never hard-coded as approved policy.
