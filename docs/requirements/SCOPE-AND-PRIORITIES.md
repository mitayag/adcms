# Scope and Priorities

**Project:** ADCMS
**Baseline:** 0.3
**Related:** `SRS.md`, `RTM.md`, `OPEN-QUESTIONS.md`, `../PROJECT-ROADMAP.md`

This document separates what the project owner **explicitly requested** from
**supporting/derived** requirements and from **proposed** enhancements that require
scope validation. It is the authority for what Release 1.0 may implement.

---

## 1. Classification

| Class | Meaning | Count (FR) |
| --- | --- | --- |
| **OWNER** | Explicitly requested in the owner's objectives/baseline. | 61 |
| **DERIVED** | Necessary supporting requirement derived from objectives, business rules or security needs. | 14 |
| **PROPOSED** | Enhancement needing scope validation; not approved for 1.0. | 6 |

> Non-functional requirements (NFR-001…NFR-033) are all part of the approved baseline
> and are classified as OWNER/platform constraints.

Exact per-requirement classification is in the **Source** column of `RTM.md` and
`SRS.md`.

---

## 2. Release 1.0 approved scope

The following are approved for Release 1.0 (subject to stage-by-stage authorization):

- **Multi-branch** (FR-001–FR-008): responsive app, centralized DB, branch CRUD,
  hours/holidays, staff/dentist assignment, shared patient records, branch and
  consolidated reporting, branch access restrictions.
- **Patients** (FR-009–FR-016): registration, search, duplicate detection, updates,
  history views, documents, audit trail.
- **Dentists** (FR-017–FR-023): profiles, branch assignment, schedules, breaks/leaves,
  schedule view, conflict detection, reassignment.
- **Reservations/Appointments** (FR-024–FR-035): creation, availability, 60-min default,
  eligible assignment, overlap prevention, secretary confirmation, fees, deductions,
  refunds, cancellation/rescheduling, status history, expiry.
- **Services/Pricing** (FR-037–FR-042): catalog, standard price, branch price, duration,
  reservation fee, activation.
- **Billing/Payments** (FR-043–FR-054): itemized bills, multiple services, deposit
  deductions, discounts/adjustments, split/partial payments, balances, refunds,
  printable acknowledgments, financial history, attribution, authorization.
- **HMO** (FR-055–FR-061): providers, memberships, LOAs, coverage, claims/receivables,
  settlements, reports.
- **Reporting** (FR-062–FR-071): daily appointments/collections, branch financials,
  dentist utilization, payment methods, reservation/refund, outstanding balances, HMO,
  consolidated, cancelled/no-show.
- **Clinic-specific** (FR-072–FR-075, FR-081): branding/logo, categories,
  specializations, eligibility, branch service availability.
- **Non-functional** (NFR-001–NFR-033): security, RBAC, branch isolation, audit,
  Docker, CI/CD, backups, ops.

---

## 3. Proposed scope (requires validation before implementation)

These are tracked as `PROPOSED` with target release `TBD`. They must not be built in
Release 1.0 without explicit owner approval.

| ID | Requirement | Why it needs validation | Recommendation |
| --- | --- | --- | --- |
| FR-036 | Appointment reminder integrations | External provider, cost, consent, PHI in transit | Design interface only in 1.0; implement after provider selection |
| FR-076 | Recurring patient appointments | Complex conflict/expiry/series semantics | Defer to a post-1.0 release |
| FR-077 | Multi-session treatment management | Overlaps treatment-planning scope | Defer; define with EDR roadmap |
| FR-078 | Treatment installment payments | Requires approved installment/credit policy | Defer until OQ-026 resolved |
| FR-079 | Patient referral management | Workflow and data ownership unclear | Defer; low operational urgency |
| FR-080 | Follow-up appointment scheduling | Related to recurring/EPR scope | Defer or implement as a simple "linked appointment" only if approved |

**Decision:** Release 1.0 implements none of the above. The data model may leave
nullable extension points only where documented and non-functional (no stubs that
imply progress).

---

## 4. Out of scope for Release 1.0 (future modules)

Not approved, not designed in detail, not implemented:

Electronic dental records · dental charting/odontogram · treatment planning ·
dental imaging/X-rays · prescription management · dental supply inventory · dentist
commissions · SMS/email notifications (beyond an adapter interface) · online payment
gateway · patient portal · dental chair/treatment room management · expense
management · accounting integration · tax-compliant invoicing integration · advanced
analytics.

The architecture is designed so these can be added as modules without a major
redesign, but no scaffolding implying implementation is created in Stage 0.

---

## 5. MoSCoW prioritization

| Priority | Meaning | Examples |
| --- | --- | --- |
| **Must** | Required for a usable, safe Release 1.0 | Branch isolation, scheduling + DB conflict prevention, reservation fee integrity, billing/payments, HMO receivables, RBAC/audit |
| **Should** | Important, may slip within 1.x if necessary | Some reporting (utilization, method breakdown), branch pricing, document upload, printable acknowledgments |
| **Could** | Desirable, proposed | Reminders, recurring appointments, referrals, installments |
| **Won't (this release)** | Explicitly excluded | Patient portal, EDR/charting, imaging, inventory |

Priorities per requirement are in the RTM.

---

## 6. Scope-change control

Any addition or change must:

1. Be recorded in `REQUIREMENTS-CHANGE-LOG.md` with rationale and approval status.
2. Preserve existing requirement IDs (never renumber; add new IDs at the end).
3. Be reflected in `RTM.md` and, if it affects architecture, in an ADR.
4. Be approved by the project owner before implementation.

Until approved, proposed features remain out of scope.
