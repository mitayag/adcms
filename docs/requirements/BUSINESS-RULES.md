# Business Rules

**Project:** ADCMS
**Status:** Baseline rules approved for design; *policy values* remain subject to clinic approval.
**Related:** `SRS.md`, `OPEN-QUESTIONS.md`, `../architecture/DATABASE-DESIGN.md`, `../security/RBAC-MATRIX.md`

Rules use stable IDs (`BR-<area>-NN`). Rules are normative unless marked **POLICY**
(configurable value awaiting clinic approval). "Must" denotes an invariant enforced
server-side and, where noted, in the database.

---

## 1. Patient records

| ID | Rule |
| --- | --- |
| BR-PAT-01 | A patient has exactly one centralized identity across all branches (FR-002, FR-006, FR-009). |
| BR-PAT-02 | Patient identifiers (system patient number) are unique and immutable once assigned. Corrections use attributes, not identifier mutation. |
| BR-PAT-03 | A patient never re-registers to visit another branch; the same record is shared with authorized users (FR-006, FR-010). |
| BR-PAT-04 | Potential duplicate records (e.g., same name + birth date + contact) are flagged for authorized review (FR-011). |
| BR-PAT-05 | Duplicate records are **never** merged automatically. Any merge is an authorized, audited operation with a reversible record of pre-merge values. |
| BR-PAT-06 | Patient access and changes are audited (actor, time, branch, action) without logging unnecessary PHI payloads (FR-016, NFR-007). |
| BR-PAT-07 | Clinical and financial information have separate permissions; access to one does not imply access to the other (NFR-002, NFR-015). |
| BR-PAT-08 | Patient data is not permanently deleted through ordinary administrative operations; archival/retention controls apply (NFR-015). Hard deletion requires explicit written approval and a documented procedure. |
| BR-PAT-09 | Cross-branch access is explicit. Centralization does not grant all employees access to all records (FR-008, NFR-003). |

---

## 2. Appointment scheduling

| ID | Rule |
| --- | --- |
| BR-SCH-01 | Default appointment duration is **60 minutes** per dentist (FR-026). |
| BR-SCH-02 | Longer procedures may occupy consecutive slots, subject to clinic approval (FR-040). |
| BR-SCH-03 | A dentist cannot have overlapping appointments at the same time at **any** branch (FR-022, FR-028, NFR-013). |
| BR-SCH-04 | A dentist must be assigned to the selected branch and eligible for the requested service (FR-027, FR-075, FR-081). |
| BR-SCH-05 | Availability considers branch operating hours, holidays, dentist working hours, breaks, leaves and configured travel buffers (FR-004, FR-019, FR-020). |
| BR-SCH-06 | Inter-branch travel buffers are **POLICY** (configurable per branch pair or global). |
| BR-SCH-07 | Pending reservations may temporarily hold a slot; holds do not constitute confirmation (FR-024, FR-035). |
| BR-SCH-08 | Rescheduling repeats **all** availability and eligibility checks; the previous schedule is retained in history (FR-033). |
| BR-SCH-09 | Double booking is prevented at the database transaction level, not only by application pre-checks. A PostgreSQL exclusion constraint on `(dentist_id, tstzrange(start_at, end_at))` is the last line of defense (NFR-013). |
| BR-SCH-10 | Concurrent requests must be handled correctly; exactly one of two conflicting requests may commit. Isolation/locking strategy documented in ADR-006. |
| BR-SCH-11 | Expiration releases holds safely and only if the reservation is still unpaid/unconfirmed per policy (FR-035). |
| BR-SCH-12 | Time intervals are **half-open** `[start, end)` so back-to-back appointments do not conflict. |
| BR-SCH-13 | Timestamps are stored UTC (`timestamptz`); clinic policy and display use `Asia/Manila` (DST-free but still explicit). |
| BR-SCH-14 | Frontend validation and "check availability then insert" are insufficient alone; server and database invariants are mandatory. |
| BR-SCH-15 | Walk-in and emergency appointment handling is **POLICY** (see OQ-013, OQ-014); the model must allow overrides only through an authorized, audited path. |

**Conflict invariant (conceptual):**

```sql
-- Conceptual only; exact migration is created in Stage 2A/4A.
ALTER TABLE appointments
  ADD CONSTRAINT appointments_no_overlap
  EXCLUDE USING gist (
    dentist_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status NOT IN ('CANCELLED','REJECTED','EXPIRED','NO_SHOW'));
```

---

## 3. Reservation workflow

### 3.1 Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: request created + slot held
    PENDING_PAYMENT --> PENDING_CONFIRMATION: reservation fee recorded
    PENDING_PAYMENT --> EXPIRED: hold expires (unpaid)
    PENDING_CONFIRMATION --> CONFIRMED: secretary verifies
    PENDING_CONFIRMATION --> REJECTED: secretary rejects
    PENDING_CONFIRMATION --> EXPIRED: confirmation window elapses
    CONFIRMED --> CHECKED_IN: patient arrives
    CONFIRMED --> NO_SHOW: patient does not arrive
    CONFIRMED --> CANCELLED: authorized cancellation
    CHECKED_IN --> IN_PROGRESS: treatment begins
    IN_PROGRESS --> COMPLETED: treatment ends
    PENDING_PAYMENT --> CANCELLED: requester cancels
    PENDING_CONFIRMATION --> CANCELLED: requester cancels
    CONFIRMED --> [*]
    COMPLETED --> [*]
    CANCELLED --> [*]
    REJECTED --> [*]
    NO_SHOW --> [*]
    EXPIRED --> [*]
```

### 3.2 Status definitions and permitted transitions

| Status | Meaning | Permitted next states |
| --- | --- | --- |
| `PENDING_PAYMENT` | Reservation placed, slot held, fee not yet recorded. | `PENDING_CONFIRMATION`, `CANCELLED`, `EXPIRED` |
| `PENDING_CONFIRMATION` | Fee recorded; awaiting secretary verification. | `CONFIRMED`, `REJECTED`, `CANCELLED`, `EXPIRED` |
| `CONFIRMED` | Secretary confirmed; appointment secured. | `CHECKED_IN`, `CANCELLED`, `NO_SHOW` |
| `CHECKED_IN` | Patient present at the branch. | `IN_PROGRESS`, `NO_SHOW` (policy exception) |
| `IN_PROGRESS` | Treatment underway. | `COMPLETED` |
| `COMPLETED` | Treatment finished. | terminal |
| `CANCELLED` | Cancelled by authorized user/patient. | terminal |
| `REJECTED` | Secretary rejected the reservation. | terminal |
| `NO_SHOW` | Patient failed to attend. | terminal |
| `EXPIRED` | Unpaid/unconfirmed reservation lapsed per policy. | terminal |

Any transition not listed is rejected. Every transition writes an
`appointment_status_history` row with `from_status`, `to_status`, actor, branch,
reason (where required) and timestamp (FR-034).

### 3.3 Roles, prerequisites and audit

| Transition | Responsible role(s) | Prerequisite | Audit event |
| --- | --- | --- | --- |
| create → `PENDING_PAYMENT` | Secretary, Patient (future) | Slot held; service/dentist eligible | `reservation.created` |
| → `PENDING_CONFIRMATION` | Secretary | Reservation fee recorded or waived per policy | `reservation.fee_recorded` |
| → `CONFIRMED` | Secretary | Fee verified; slot still free | `reservation.confirmed` |
| → `REJECTED` | Secretary | Reason recorded | `reservation.rejected` |
| → `EXPIRED` | System (worker) | Configured hold/confirmation window elapsed | `reservation.expired` |
| → `CHECKED_IN` | Secretary | Arrival within allowed window | `appointment.checked_in` |
| → `IN_PROGRESS` | Dentist | Patient checked in | `appointment.started` |
| → `COMPLETED` | Dentist | Treatment recorded per scope | `appointment.completed` |
| → `CANCELLED` | Secretary / authorized user | Reason; refund/cancellation policy applied | `appointment.cancelled` |
| → `NO_SHOW` | Secretary | Policy window elapsed | `appointment.no_show` |
| reschedule | Secretary | Availability re-checked; policy applied | `appointment.rescheduled` |

**Separation invariant:** appointment status, payment status and refund status are
**independent** fields. A confirmed appointment can have an outstanding balance; a
refunded deposit does not automatically change appointment status without an explicit
authorized action.

### 3.4 Reservation fee rules

| ID | Rule |
| --- | --- |
| BR-RES-01 | Reservation fees are configurable (per service, per branch, or default) (FR-041). |
| BR-RES-02 | A fee may be deducted from the final bill, applied exactly once (FR-031, FR-045). |
| BR-RES-03 | Full or partial refunds are supported (FR-032, FR-050). |
| BR-RES-04 | Refunds require appropriate authorization and are audited (FR-054, NFR-002, NFR-008). |
| BR-RES-05 | Fees may transfer to a rescheduled appointment **POLICY** (OQ, subject to approval). |
| BR-RES-06 | A fee must never be counted twice when applied to a bill; allocation is single-use (NFR-014). |
| BR-RES-07 | Refund amount must not exceed the eligible refundable balance after prior refunds and deductions (FR-050, NFR-014). |
| BR-RES-08 | An already refunded deposit cannot be deducted from a final bill. |
| BR-RES-09 | Expiration must not silently confiscate or refund a paid fee; the outcome follows an approved policy and is recorded (FR-035). |
| BR-RES-10 | Policy values — fee amount, hold duration, cancellation deadline, refund eligibility, no-show policy, rescheduling restrictions, cross-branch transfer — are **not hard-coded** (Section 8.4). |

---

## 4. Billing and payments

### 4.1 Financial model separation

The design separates these concepts; they must not be conflated in storage or code:

1. Dental service charges (catalog/pricing).
2. Invoices / internal billing records.
3. Payment receipts (actual funds received).
4. Reservation deposits.
5. Payment allocations (payment → invoice).
6. Discounts.
7. Adjustments.
8. Refunds.
9. Outstanding patient balances (derived).
10. HMO receivables.
11. HMO settlements.

### 4.2 Rules

| ID | Rule |
| --- | --- |
| BR-FIN-01 | Money is stored as `NUMERIC(14,2)` (or integer minor units) and computed with decimal types, never IEEE floats (NFR-014). |
| BR-FIN-02 | Posted financial transactions are immutable. Corrections use authorized reversals, voids, refunds or adjustments that create new linked records (FR-052, FR-054, NFR-014). |
| BR-FIN-03 | Every payment records the branch and responsible employee, derived from the session, never from client input (FR-053). |
| BR-FIN-04 | Payment methods: cash, credit card, debit card, HMO coverage; e-wallet and bank transfer are **proposed** (Section 8.5). Each method carries appropriate metadata. |
| BR-FIN-05 | Split payments across methods and partial payments are supported (FR-047, FR-048). |
| BR-FIN-06 | Payment posting is idempotent: an idempotency key prevents duplicate posting on retry (NFR-014, ADR-007). |
| BR-FIN-07 | Total allocations to an invoice must not exceed its outstanding balance. |
| BR-FIN-08 | Refunds cannot exceed the eligible refundable amount and require authorization (FR-050, FR-054). |
| BR-FIN-09 | Discounts and adjustments require appropriate authorization and are audited (FR-046, FR-054). |
| BR-FIN-10 | No complete card numbers, PINs or CVV codes are stored. Only last-4/reference metadata where operationally necessary. |
| BR-FIN-11 | Internal payment acknowledgments are distinct from legally compliant tax invoices. Philippine invoicing requirements must be validated before any official invoicing (OQ-031). |
| BR-FIN-12 | Outstanding balance = charges − authorized discounts/adjustments − payments allocated − refunds applied − HMO-covered amounts recognized, computed exactly from the ledger. |
| BR-FIN-13 | Historical prices are snapshotted on invoice lines so later catalog price changes never alter historical bills. |
| BR-FIN-14 | Financial posting and allocation occur in a single database transaction with row-level protection against concurrent over-allocation. |
| BR-FIN-15 | Reconciliation reports must tie to the ledger, not to independently recomputed figures. |

---

## 5. HMO management

| ID | Rule |
| --- | --- |
| BR-HMO-01 | HMO coverage is **not** classified as cash collected until settlement is received (FR-059, FR-060). |
| BR-HMO-02 | The system records providers, membership verification, authorization/LOA references, approved coverage, patient co-payment, claims, receivables, partial and full settlements, rejected/disputed claims and adjustments (FR-055–FR-060). |
| BR-HMO-03 | Coverage decisions affect patient balance and HMO receivable separately; totals must reconcile (FR-058, FR-068). |
| BR-HMO-04 | A rejected or disputed claim does **not** automatically become patient debt. Converting it requires an approved clinic policy and an authorized, audited adjustment (Section 8.6). |
| BR-HMO-05 | HMO settlements allocate to claims/receivables exactly; partial settlements leave a remaining receivable; variances are handled by explicit adjustments. |
| BR-HMO-06 | HMO receivables and settlements are reported separately from cash collections (FR-061, FR-069). |

---

## 6. Authorization and branch scope rules

| ID | Rule |
| --- | --- |
| BR-AUTH-01 | Authorization is permission-based and re-checked server-side on every request (NFR-002). |
| BR-AUTH-02 | A user may hold multiple roles and multiple branch assignments; effective permissions are the union, still bounded by branch scope. |
| BR-AUTH-03 | Branch scope is derived from the authenticated session, never from a client-supplied `branchId` (NFR-003). |
| BR-AUTH-04 | Cross-branch patient access requires an explicit permission/grant; it is never implied by centralization. |
| BR-AUTH-05 | Deny by default: a missing permission or missing branch grant results in denial. |
| BR-AUTH-06 | Privileged roles require MFA (NFR-005). |
| BR-AUTH-07 | Financial voids, refunds, adjustments and discount approvals require the specific permission, not merely a role name (FR-054). |
| BR-AUTH-08 | Every denied authorization attempt is logged without sensitive payloads. |

---

## 7. Data, audit and retention rules

| ID | Rule |
| --- | --- |
| BR-DATA-01 | All development, test, fixture, log, screenshot and prompt data must be synthetic. |
| BR-DATA-02 | Patient/clinical data is classified as sensitive personal information; minimize collection and exposure. |
| BR-DATA-03 | Audit logs are append-only and protected from ordinary modification (NFR-007, NFR-008). |
| BR-DATA-04 | Retention periods are **POLICY** pending clinic/legal approval (OQ-027, OQ-028). |
| BR-DATA-05 | Backups are encrypted, stored off-site, and restoration is verified (NFR-009, NFR-010, NFR-028). |
| BR-DATA-06 | Disposal/deletion of sensitive data requires an approved procedure; ordinary UI deletion of patient records is prohibited. |

---

## 8. Configurability boundary

The following must be configurable (settings or policy tables) and **must not** be
hard-coded: reservation fee amount, hold duration, cancellation deadline, refund
eligibility, no-show policy, rescheduling restrictions, deposit transfer across
branches, clinic operating hours, holiday calendar, travel buffers, financial approval
limits, discounts, payment method enablement, and retention periods. Defaults may be
seeded for development, but they are not approved policy.
