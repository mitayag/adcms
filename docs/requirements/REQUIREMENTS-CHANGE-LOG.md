# Requirements Change Log

**Project:** ADCMS
**Policy:** Requirement identifiers (FR-001…FR-081, NFR-001…NFR-033) are **immutable**
and must never be renumbered. Retirements are marked with a status; new requirements
are appended with new IDs at the end and recorded here.

---

## Version history

| Version | Date | Author | Summary |
| --- | --- | --- | --- |
| 0.1 | 2026-11-28 | Project owner | Initial functional objectives (14 objective areas). |
| 0.2 | 2026-11-28 | Project owner | Expanded to 81 functional and 33 non-functional requirements. |
| 0.3 | 2026-11-28 | Stage 0 baseline | Baseline established and traced in RTM; proposed items identified. |

---

## Baseline 0.3 — Stage 0

### Added

- Established **81 functional requirements** (FR-001…FR-081) organized into nine
  modules: Multi-Branch, Patient Information, Dentist Management, Reservations and
  Appointments, Dental Services and Pricing, Billing and Payment, HMO, Dashboard and
  Reporting, Clinic-Specific Enhancements.
- Established **33 non-functional requirements** (NFR-001…NFR-033).
- Recorded requirement **source** per item: OWNER, DERIVED, or PROPOSED.
- Recorded **approval status**, **target release** and **implementation stage** per
  requirement in the RTM.

### Classified as PROPOSED (not approved for Release 1.0)

| ID | Requirement | Reason |
| --- | --- | --- |
| FR-036 | Appointment reminder integrations | External provider/consent not selected; interface only in 1.0 |
| FR-076 | Recurring patient appointments | Scope/semantics need validation |
| FR-077 | Multi-session treatment management | Overlaps future EDR/treatment planning |
| FR-078 | Treatment installment payments | Requires approved installment/credit policy |
| FR-079 | Patient referral management | Workflow/data ownership unclear |
| FR-080 | Follow-up appointment scheduling | Related to recurring/EDR scope |

### Clarifications (no ID changes)

- **FR-031/FR-045:** clarified that a reservation deposit is applied **exactly once**
  and cannot be double-applied; an already-refunded deposit is not deductible.
- **FR-028/NFR-013:** clarified that conflict prevention must be enforced by a
  PostgreSQL exclusion constraint in addition to application checks.
- **NFR-014:** clarified idempotency requirement for payment posting.
- **FR-053:** clarified branch/employee attribution is derived from session, never
  client input.
- **NFR-005:** clarified TOTP-based MFA is the design target (not SMS-only).
- Separation of appointment status, payment status and refund status made explicit in
  `BUSINESS-RULES.md`.

### Not changed

- No requirement retired in 0.3.
- No requirement renumbered.

---

## Change procedure

1. Propose change with rationale, impacted IDs, and affected docs/tests.
2. Project owner approves or rejects.
3. If approved, append a dated entry here; do not renumber existing IDs.
4. Update `SRS.md`, `RTM.md`, `SCOPE-AND-PRIORITIES.md`, affected ADRs and test
   inventory.
5. Record user-visible changes in the root `CHANGELOG.md`.

## Pending change requests

| CR | Description | Status |
| --- | --- | --- |
| CR-001 | Approve/defer FR-076–FR-080 (proposed enhancements) | OPEN — awaiting owner |
| CR-002 | Select reminder provider for FR-036 | OPEN — deferred |
| CR-003 | Approve retention periods (OQ-028) | OPEN — awaiting clinic/legal |
| CR-004 | Confirm official invoicing requirements (OQ-031) | OPEN — awaiting accountant/legal |
