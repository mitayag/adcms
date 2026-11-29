# Workflow Wireframes

> **Visual status:** These are **preliminary Stage 0 wireframes**, retained for functional intent only. They are superseded for visual style by **ADCMS UI Design Baseline v1.0** (`UI-DESIGN-SOURCE-OF-TRUTH.md`). Do not copy their visual style into implementation.


**Project:** ADCMS
**Status:** Textual wireframes (Stage 0) — implementation is not started
**Related:** `SCREEN-INVENTORY.md`, `UI-UX-SPECIFICATION.md`, `NAVIGATION-STRUCTURE.md`

These are structured textual layouts (low-fidelity) for the required screens. They
define information hierarchy and actions, not final visual design. All screens must
support loading, empty, error, success and forbidden states, and be keyboard
accessible and responsive.

Legend: `[ Button ]` action · `( )` radio · `[x]` checkbox · `▾` select · `…` menu ·
`⚠` destructive/financial consequence · `🔒` permission-gated.

---

## 1. Login

```
┌───────────────────────────────────────────────┐
│                 [Clinic Logo]                  │
│         Alejandrino Dental Clinic              │
│      Healthy Smile & Cosmetic Excellence       │
│                                                │
│  Email                                         │
│  [____________________________________]        │
│  Password                                      │
│  [____________________________________] [👁]   │
│                                                │
│  [            Log in            ]              │
│                                                │
│  Forgot password?                              │
│                                                │
│  One-time code (when MFA required)             │
│  [______]  [ Verify ]                          │
└───────────────────────────────────────────────┘
```

- Rate-limited; generic errors; no user enumeration.
- MFA step appears only for privileged accounts (NFR-005).
- No self-registration. Session cookie is HttpOnly/Secure.

---

## 2. Dashboard

```
Header: [Logo]  [Branch: All authorized ▾]  [User ▾]
─────────────────────────────────────────────────────────────
Today · Sat, 28 Nov 2026 · Asia/Manila

[Today's appointments: 24] [Pending confirmations: 5]
[Collections today: ₱12,400.00] [Outstanding balances: ₱8,150.00]

┌ Upcoming appointments ───────────────────────────────────┐
│ Time  Patient        Dentist     Service      Status     │
│ 09:00 Juan dela Cruz Dr. Reyes   Cleaning     Confirmed  │
│ 10:00 Maria Santos   Dr. Lim     Extraction   Pending…   │
│ …                                     [View calendar]   │
└──────────────────────────────────────────────────────────┘

┌ Pending confirmations ───────┐  ┌ Alerts ─────────────────┐
│ 5 reservations need review   │  │ 2 HMO claims overdue    │
│ [Open queue]                 │  │ [View HMO]              │
└──────────────────────────────┘  └─────────────────────────┘
```

- Widgets are functional, not decorative; each links to its source.
- Figures are branch-scoped from the session; consolidated only with permission.
- Financial figures are exact decimal.

---

## 3. Branch management

```
Branches                                   [ + New branch ]
────────────────────────────────────────────────────────
Search [____________]   Status: [All ▾]

Code   Name              City        Hours        Status   Actions
BR-01  Main Clinic       Makati      M–Sat 9–18   Active   [Edit] …
BR-02  North Branch      Quezon City M–Fri 9–17   Active   [Edit] …

[Edit] → Branch detail
  Name, code (immutable after create), address, contact, timezone
  Operating hours grid (day / open / close / closed)
  Holidays list [ + Add holiday ]
  Staff & dentists assigned [ + Assign ]
  ⚠ [Deactivate branch]  (requires confirmation; blocks new work)
```

- Deactivation is not deletion; history retained.
- All changes audited. Branch scope enforced server-side.

---

## 4. Patient list

```
Patients                    [+ Register patient]
────────────────────────────────────────────────────
[🔍 Search name, patient no., contact]  Branch: [Current ▾]
Filters: Status [All ▾]  Created [Any ▾]   [Clear]

Patient No.  Name             Birth date  Contact      Branch     Actions
P-000123     Juan dela Cruz   1985-04-12  09xx…        Main       [Open]
P-000124     Maria Santos     1990-09-03  09xx…        North      [Open]
…                                                   ‹ 1 2 3 ›

Possible duplicate?  [Review duplicates 🔒]
```

- Cross-branch results only with explicit permission; otherwise branch-scoped.
- Search is server-side, paginated; no client-side full dumps of patient data.
- "Register patient" opens form with live duplicate check.

---

## 5. Patient profile

```
← Patients / Juan dela Cruz (P-000123)        [Edit] [⋯]
────────────────────────────────────────────────────────
Name: Juan dela Cruz     Birth: 1985-04-12   Sex: M
Contact: 09xx…           Email: …            Branch: Main
⚠ Sensitive information — access is audited.

Tabs: [Overview] [Appointments] [Payments] [Documents] [Medical history 🔒]

Overview
  Next appointment: 28 Nov 2026 09:00 — Cleaning — Confirmed
  Outstanding balance: ₱1,250.00
  HMO: Provider X — Member … (verified)

Appointments
  Date        Dentist     Service     Status      Actions
  28 Nov 09:00 Dr. Reyes  Cleaning    Confirmed   [Open]
  …

Payments
  Date        No.        Method  Amount     Status
  28 Nov      PAY-…      Cash    ₱500.00    Posted

Documents  [ + Upload ]   (type/size validated; download authorized)
```

- Clinical vs financial tabs respect separate permissions.
- No hard delete; archive/merge only via authorized review.
- Edit shows before/after on save; audit entry created.

---

## 6. Dentist management

```
Dentists                                  [ + New dentist ]
────────────────────────────────────────────────────────────
Search [__________]  Branch: [Current ▾]

Name          Branches        Specializations     Status   Actions
Dr. A. Reyes  Main, North     Orthodontics        Active   [Open]
Dr. B. Lim    Main            Oral Surgery        Active   [Open]

Dentist detail:
  Profile: name, license no. 🔒, bio, linked user account
  Branches: [x] Main  [x] North   (primary: Main ▾)
  Specializations: [Orthodontics] [ + Add ]
  Weekly schedule: day / start / end / branch  [ + Add block ]
  Breaks & leaves: list [ + Add unavailability ]  (type, range, reason)
  Service eligibility: multi-select services
  ⚠ [Deactivate dentist]
```

- Availability respects schedule, breaks, leaves, holidays (FR-019/020).
- Eligibility controls assignment (FR-075).

---

## 7. Appointment calendar

```
Appointments                                  [ + New reservation ]
────────────────────────────────────────────────────────────────────
Branch: [Main ▾]  Dentist: [All ▾]  View: [Week ▾]  ◀ 28 Nov – 4 Dec ▶
Legend: ● Pending payment ● Pending confirmation ● Confirmed ● In progress
        ● Completed ● Cancelled ● No-show ● Expired

        Mon 24     Tue 25     Wed 26     Thu 27     Fri 28
09:00   [Juan]     —          [Maria]    —          [Ana]
10:00   —          [Pedro]    —          [Liza]     —
11:00   [Slot]     [Slot]     [Slot]     [Slot]     [Slot]
12:00   ── break ──────────────────────────────────────────
13:00   [Slot]     [Carlos]   [Slot]     [Slot]     [Slot]
…

Click empty slot → New reservation (prefilled)
Click appointment → Detail drawer (status, history, actions)
Drag/reschedule → confirmation + revalidation (never silent)
```

- Status uses color + text label + icon.
- Mobile switches to agenda/list.
- Cross-branch conflicts are prevented by backend, not the calendar UI.

---

## 8. New reservation

```
New reservation                                Step 1 of 3
────────────────────────────────────────────────────────
Patient:  [🔍 Search or register]  → Juan dela Cruz (P-000123)
Service:  [Cleaning ▾]   Category: General Dentistry
Branch:   [Main ▾]       Dentist: ( ) Any eligible  ( ) Choose ▾
Date:     [28 Nov 2026]  Duration: 60 min (default)

Available slots (Asia/Manila):
  [09:00] [10:00] [11:00] [13:00] [14:00]

Selected: 28 Nov 2026 10:00–11:00, Dr. Reyes, Cleaning
Reservation fee: ₱500.00 (configurable)
──────────────
[ Back ]                         [ Hold slot & continue ]
```

- Availability excludes holidays, breaks, leaves, off-hours, conflicts.
- Hold creates a pending reservation; conflict returns `409` with alternatives.
- Fee is shown but not hard-coded; comes from settings/pricing.

---

## 9. Reservation confirmation queue

```
Reservations · Pending confirmation                    [Filters ▾]
──────────────────────────────────────────────────────────────────
Patient        Date/Time        Dentist    Fee      Ref      Actions
Juan dela Cruz 28 Nov 10:00     Dr. Reyes  ₱500.00  REF-…    [Confirm] [Reject]
Maria Santos   28 Nov 11:00     Dr. Lim    ₱500.00  REF-…    [Confirm] [Reject]
…

Detail drawer:
  Patient info · Service · Slot · Fee payment reference · Hold expiry
  ⚠ [Reject] requires reason; [Confirm] verifies slot still free.
```

- Confirmation re-checks availability and fee status.
- Rejection requires a reason and is audited.
- Expired holds are not shown as confirmable.

---

## 10. Dental service management

```
Services                                   [ + New service ]
────────────────────────────────────────────────────────────
Category: [All ▾]  Status: [Active ▾]

Code   Name              Category            Duration  Price      Status
SRV-01 Oral prophylaxis  General Dentistry   60 min    ₱1,500.00  Active
SRV-02 Whitening        Cosmetic Dentistry  90 min    ₱8,000.00  Active
…

Service editor:
  Name, code, category ▾, description
  Default duration (min), default reservation fee
  Branch pricing:
    Main   [₱1,500.00]  Available [x]
    North  [₱1,700.00]  Available [x]
  Dentist eligibility: multi-select
  ⚠ [Deactivate service]
```

- Categories: General, Cosmetic, Orthodontics, TMJ Disorder, Craniofacial Pain, Oral
  Surgery.
- Deactivation blocks new use; historical invoices keep snapshots.

---

## 11. Billing and payment

```
Invoice INV-2026-000123 · Juan dela Cruz        [Issue ▾] [Print ack]
────────────────────────────────────────────────────────────────────
Status: Issued      Branch: Main      Date: 28 Nov 2026
Items:
  Service                 Qty  Unit         Discount   Line total
  Oral prophylaxis         1   ₱1,500.00    ₱0.00      ₱1,500.00
  X-ray (if applicable)    1   ₱  500.00    ₱0.00      ₱  500.00

Summary:
  Subtotal                          ₱2,000.00
  Discounts / adjustments           −₱  0.00
  Reservation deposit applied       −₱500.00
  Total                             ₱1,500.00
  Paid                              ₱  500.00
  Balance due                       ₱1,000.00
  HMO covered (receivable)          ₱  0.00

Record payment:
  Method [Cash ▾]  Amount [₱ 500.00]  Ref [______]
  [ + Add split payment ]      [ Record payment ]
```

- Deposit applied exactly once; already refunded deposit not deductible.
- Split/partial payments supported; exact decimal arithmetic.
- Posted payments read-only; corrections via refund/reversal.
- "Print acknowledgment" is explicitly **not** a tax invoice.

---

## 12. Refund approval

```
Refunds · Pending approval
──────────────────────────────────────────────────────────────
Refund No.  Patient        Source        Requested  Eligible   Status
RF-000045   Juan dela Cruz Reservation   ₱500.00    ₱500.00    Requested
RF-000046   Maria Santos   Payment       ₱200.00    ₱150.00    Requested
…

Detail:
  Requested by: Secretary A · Reason: …
  Original transaction: PAY-… / RF-… (posted)
  Prior refunds: ₱0.00   Eligible balance: ₱500.00
  Amount requested: ₱500.00
  ⚠ [Approve]  [Reject]  (requires payment.refund.approve)
  After approval: [Post refund]
```

- Requested amount cannot exceed eligible balance (server-enforced).
- Approval and posting are audited; unauthorized users are denied.
- Refunded deposit cannot later be deducted from a bill.

---

## 13. HMO management

```
HMO Management                         [ + Provider ] [ + Membership ]
────────────────────────────────────────────────────────────────────────
Tabs: [Providers] [Memberships] [Authorizations] [Claims] [Receivables]

Providers:
  Code   Name           Status   Actions
  HMO-1  Provider X     Active   [Open]

Claims:
  Claim No.  Patient        Invoice       Claimed   Covered   Status
  CLM-001    Juan dela Cruz INV-…         ₱5,000    ₱4,000    Submitted

Claim detail:
  LOA/authorization: LOA-… (valid until …)
  Covered: ₱4,000.00   Patient co-pay: ₱1,000.00
  Receivable status: Open (not cash until settled)
  Settlements: [ + Record settlement ]
  ⚠ Rejected claims do not auto-become patient debt.
```

- Coverage is a receivable; settled amounts are separate cash.
- Partial and full settlements supported; allocations reconcile.

---

## 14. Reports

```
Reports
────────────────────────────────────────────────────────────
Operational            Financial               HMO
[Daily appointments]   [Daily collections]     [HMO receivables]
[Dentist utilization]  [Branch financials]     [HMO settlements]
[Cancelled/no-show]    [Payment methods]
                       [Reservation fees/refunds]
                       [Outstanding balances]
                       [Consolidated multi-branch 🔒]

Report view:
  Filters: Branch [Current ▾]  Date range [__]  [Run]
  [Export CSV]  [Print]
  Table + totals (exact decimal)
  Generated at … · Branch scope …
```

- All reports reconcile to the ledger; branch/consolidated scope enforced.
- No fabricated data; empty ranges show an explicit empty state.

---

## 15. User management

```
Users                                   [ + New user ]
────────────────────────────────────────────────────────
Search [________]  Status [All ▾]

Name          Email            Roles              Branches        MFA   Status
A. Admin      admin@…          Super Admin        All             On    Active
R. Cruz       r.cruz@…         Secretary          Main            On    Active
…

User editor:
  Display name, email, active
  Roles: [x] Secretary  [ ] Branch Admin …
  Branches: [x] Main  [x] North  (primary: Main ▾)
  MFA: [Enroll]  Reset password [Send reset]
  ⚠ [Deactivate user]
```

- Multiple roles/branches supported; effective permissions are the union ∩ branch.
- MFA required for privileged roles.
- All changes audited; no password values shown.

---

## 16. Audit logs

```
Audit logs                                   [Export]
────────────────────────────────────────────────────────
Filters: Date [__]  Actor [__]  Action [All ▾]  Branch [Current ▾]
         Severity [All ▾]  Entity [__]

Time              Actor      Action              Entity         Branch  Severity
28 Nov 09:12:03   r.cruz     patient.update      P-000123       Main    INFO
28 Nov 09:15:44   r.cruz     payment.posted      PAY-…          Main    INFO
28 Nov 09:20:10   —          auth.denied         /api/v1/…      Main    SECURITY
…

Row detail: before/after summary (no secrets, minimal PHI), request ID, IP.
```

- Append-only; read-only UI.
- No full clinical/financial payloads; no secrets.
- Access itself is permission-gated and audited.

---

## 17. System settings

```
System settings                                   [Save]
────────────────────────────────────────────────────────
Tabs: [General] [Scheduling] [Reservations] [Financial] [Security]

General
  Clinic name, logo (preserved asset), timezone (Asia/Manila)

Scheduling
  Default duration (60 min), travel buffer (min), booking window

Reservations
  Fee default ₱____, hold duration ____ h, cancellation deadline ____ h,
  no-show policy ▾, refund policy ▾, cross-branch transfer ( )

Financial
  Approval limits for discounts/refunds/voids, payment methods enabled

Security
  Session idle/absolute timeout, MFA enforcement for privileged roles

⚠ Changes affect clinic policy and are audited.
```

- Policy values are configurable, never hard-coded.
- Secrets are **not** stored here; they come from the secret store.
- Changes are versioned and audited.

---

## 18. Responsive and state notes

- Mobile: tables become stacked cards; calendar becomes agenda; dialogs become
  full-screen sheets.
- Every screen: skeleton loading, empty state with action, error with retry, success
  confirmation, forbidden without data leakage.
- Destructive and financial actions always require confirmation showing amount/effect.