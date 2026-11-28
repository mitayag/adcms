# RBAC and Authorization Matrix

**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `SECURITY-REQUIREMENTS.md`, `../architecture/API-DESIGN.md`, `../requirements/BUSINESS-RULES.md`

Authorization is **permission-based**, evaluated server-side on every request. Role
names are convenience bundles; the permission key is the unit of enforcement. A user
may hold multiple roles and multiple branch assignments; effective permissions are the
**union** of role permissions, always bounded by **branch scope**.

---

## 1. Roles

| Key | Role | Scope model |
| --- | --- | --- |
| `SUPER_ADMIN` | Super Administrator | System-wide configuration, users, audit |
| `CLINIC_OWNER` | Clinic Owner / Manager | Consolidated operations, financial approvals |
| `BRANCH_ADMIN` | Branch Administrator | Assigned branch operations and personnel |
| `SECRETARY` | Secretary / Receptionist | Assigned branch front-desk operations |
| `DENTIST` | Dentist | Own schedule and authorized patient information |
| `PATIENT` | Patient (future, not in 1.0) | Own records only; separately scoped |

Users without a role have no access. Deny by default.

---

## 2. Branch scope rules

| Rule | Description |
| --- | --- |
| B | Permission applies only within the user's assigned branch(es). |
| ALL | Permission applies system-wide (Super Admin / explicitly granted). |
| CROSS | Cross-branch read requires a specific `.cross_branch` permission. |
| OWN | Limited to the user's own records (e.g., dentist's own schedule). |
| — | Not granted. |

The server derives branch IDs from the session. A client-supplied branch is accepted
only if within scope; it never expands access.

---

## 3. Permission matrix

Legend: ✓ granted · B branch-scoped · O own only · R read-only · C cross-branch · — denied.

### 3.1 Administration

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `branch.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | ✓ B |
| `branch.create` | ✓ | ✓ | — | — | — |
| `branch.update` | ✓ | ✓ | — | — | — |
| `branch.activate` | ✓ | ✓ | — | — | — |
| `branch.hours.manage` | ✓ | ✓ | ✓ B | — | — |
| `branch.holiday.manage` | ✓ | ✓ | ✓ B | — | — |
| `branch.staff.assign` | ✓ | ✓ | ✓ B | — | — |
| `user.read` | ✓ ALL | ✓ ALL | ✓ B | — | — |
| `user.create` | ✓ | — | — | — | — |
| `user.update` | ✓ | — | ✓ B (non-privileged) | — | — |
| `user.deactivate` | ✓ | — | — | — | — |
| `user.role.manage` | ✓ | — | — | — | — |
| `user.branch.manage` | ✓ | — | — | — | — |
| `role.read` | ✓ | ✓ | — | — | — |
| `role.manage` | ✓ | — | — | — | — |
| `settings.read` | ✓ | ✓ | ✓ B | — | — |
| `settings.manage` | ✓ | — | — | — | — |
| `audit.read` | ✓ ALL | ✓ ALL | ✓ B | — | — |
| `audit.read.cross_branch` | ✓ | ✓ | — | — | — |

### 3.2 Patients

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `patient.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | ✓ B (authorized) |
| `patient.read.cross_branch` | ✓ | ✓ | — | — | — |
| `patient.create` | ✓ | ✓ | ✓ B | ✓ B | — |
| `patient.update` | ✓ | ✓ | ✓ B | ✓ B | — |
| `patient.archive` | ✓ | ✓ | ✓ B | — | — |
| `patient.duplicate.review` | ✓ | ✓ | ✓ B | — | — |
| `patient.document.upload` | ✓ | ✓ | ✓ B | ✓ B | — |
| `patient.document.read` | ✓ | ✓ | ✓ B | ✓ B | ✓ B |
| `patient.medical.read` | ✓ | ✓ | ✓ B | — | ✓ B |
| `patient.medical.update` | ✓ | ✓ | ✓ B | — | ✓ B |

### 3.3 Dentists

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `dentist.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | ✓ O |
| `dentist.create` | ✓ | ✓ | ✓ B | — | — |
| `dentist.update` | ✓ | ✓ | ✓ B | — | ✓ O (limited) |
| `dentist.deactivate` | ✓ | ✓ | — | — | — |
| `dentist.branch.assign` | ✓ | ✓ | ✓ B | — | — |
| `dentist.schedule.manage` | ✓ | ✓ | ✓ B | — | ✓ O (propose) |
| `dentist.availability.manage` | ✓ | ✓ | ✓ B | — | ✓ O (request) |
| `dentist.eligibility.manage` | ✓ | ✓ | ✓ B | — | — |
| `dentist.specialization.manage` | ✓ | ✓ | — | — | — |

### 3.4 Appointments and reservations

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `appointment.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | ✓ O |
| `appointment.read.cross_branch` | ✓ | ✓ | — | — | — |
| `appointment.create` | ✓ | ✓ | ✓ B | ✓ B | — |
| `appointment.reassign` | ✓ | ✓ | ✓ B | — | — |
| `appointment.cancel` | ✓ | ✓ | ✓ B | ✓ B | ✓ O |
| `appointment.reschedule` | ✓ | ✓ | ✓ B | ✓ B | — |
| `appointment.checkin` | ✓ | ✓ | ✓ B | ✓ B | — |
| `appointment.start` | ✓ | ✓ | ✓ B | — | ✓ O |
| `appointment.complete` | ✓ | ✓ | ✓ B | — | ✓ O |
| `appointment.noshow` | ✓ | ✓ | ✓ B | ✓ B | — |
| `reservation.confirm` | ✓ | ✓ | ✓ B | ✓ B | — |
| `reservation.reject` | ✓ | ✓ | ✓ B | ✓ B | — |
| `reservation.fee.record` | ✓ | ✓ | ✓ B | ✓ B | — |
| `reservation.fee.refund` | ✓ | ✓ | — | — | — |
| `reservation.refund.approve` | ✓ | ✓ | — | — | — |

> Refund of reservation fees is an approver action, separated from recording fees.

### 3.5 Services and pricing

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `service.read` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `service.create` | ✓ | ✓ | ✓ B | — | — |
| `service.update` | ✓ | ✓ | ✓ B | — | — |
| `service.deactivate` | ✓ | ✓ | ✓ B | — | — |
| `service.price.manage` | ✓ | ✓ | ✓ B | — | — |
| `service.availability.manage` | ✓ | ✓ | ✓ B | — | — |
| `service.category.manage` | ✓ | ✓ | — | — | — |

### 3.6 Billing, payments and refunds

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `invoice.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |
| `invoice.create` | ✓ | ✓ | ✓ B | ✓ B | — |
| `invoice.update` | ✓ | ✓ | ✓ B | ✓ B | — |
| `invoice.issue` | ✓ | ✓ | ✓ B | ✓ B | — |
| `invoice.adjust` | ✓ | ✓ | — | — | — |
| `invoice.void` | ✓ | ✓ | — | — | — |
| `payment.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |
| `payment.record` | ✓ | ✓ | ✓ B | ✓ B | — |
| `payment.reverse` | ✓ | ✓ | — | — | — |
| `payment.refund` | ✓ | ✓ | — | — | — |
| `payment.refund.approve` | ✓ | ✓ | — | — | — |

> **Separation of duties:** recording a payment/refund request is distinct from
> approving or posting a refund. A user should not approve their own refund where
> policy disallows it; this is configurable and audited.

### 3.7 HMO

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `hmo.provider.read` | ✓ | ✓ | ✓ | ✓ | — |
| `hmo.provider.manage` | ✓ | ✓ | — | — | — |
| `hmo.membership.manage` | ✓ | ✓ | ✓ B | ✓ B | — |
| `hmo.authorization.manage` | ✓ | ✓ | ✓ B | ✓ B | — |
| `hmo.claim.manage` | ✓ | ✓ | ✓ B | ✓ B | — |
| `hmo.settlement.manage` | ✓ | ✓ | — | — | — |
| `hmo.receivable.read` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |

### 3.8 Reporting

| Permission | Super Admin | Owner | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| `report.appointments` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | ✓ O |
| `report.collections` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |
| `report.financial.branch` | ✓ ALL | ✓ ALL | ✓ B | — | — |
| `report.financial.consolidated` | ✓ | ✓ | — | — | — |
| `report.dentist` | ✓ ALL | ✓ ALL | ✓ B | — | ✓ O |
| `report.payments` | ✓ ALL | ✓ ALL | ✓ B | — | — |
| `report.reservations` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |
| `report.balances` | ✓ ALL | ✓ ALL | ✓ B | — | — |
| `report.hmo` | ✓ ALL | ✓ ALL | ✓ B | ✓ B | — |

---

## 4. Multi-role and multi-branch behavior

- Effective permissions = union of all role permissions.
- Effective branch scope = union of assigned branch IDs (and `ALL` only where granted).
- A permission that is `B` (branch-scoped) still requires the target record's branch to
  be in scope, even if the user has the permission from another role.
- A user with `patient.read` but no `patient.read.cross_branch` sees only patients
  tied to their assigned branches; cross-branch visibility requires the explicit
  permission **and** the record's branch to be authorized.

### Worked example

A user holds `SECRETARY` at Branch A and `BRANCH_ADMIN` at Branch B:

- Can register patients at A and B (union).
- Can adjust branch hours at B only (`branch.hours.manage` B).
- Cannot read Branch C patients without `patient.read.cross_branch`.
- Cannot approve refunds (neither role grants it).

---

## 5. Privileged accounts and MFA

- `SUPER_ADMIN`, `CLINIC_OWNER`, and users with financial approval permissions are
  privileged and require MFA (NFR-005).
- MFA is TOTP-based (not SMS-only). Recovery codes are single-use and stored hashed.
- Enrolling/resetting MFA is audited; disabling MFA requires elevated authorization.

---

## 6. Enforcement points

| Layer | Enforcement |
| --- | --- |
| Route guard | Authentication + permission key (`@RequirePermission`) |
| Branch guard | Record branch ∈ session branch scope, or explicit cross-branch |
| Service | Re-check invariants and ownership; derive actor/branch from `AuthContext` |
| Repository | Mandatory branch filter/assertion for branch-owned tables |
| Database | Constraints, least-privilege roles, append-only financial/audit tables |
| UI | Hides unavailable actions (UX only, never authorization) |

Denials are logged as security events without leaking record existence.

---

## 7. Anti-patterns (forbidden)

- Checking only `role === 'SECRETARY'` instead of a permission key.
- Trusting a client-supplied `branchId`, `userId`, `role`, price or total.
- Hiding a button and assuming the endpoint is protected.
- Granting cross-branch read implicitly via centralization.
- Allowing a user to approve their own high-risk refund without policy check.
- Logging tokens, passwords, full card data or unnecessary PHI.
