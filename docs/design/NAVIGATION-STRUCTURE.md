# Navigation Structure

> **Visual status:** Navigation composition is now governed by the approved baseline (`UI-DESIGN-SOURCE-OF-TRUTH.md`). This document remains the functional navigation reference; role enforcement is still future Stage 2B.


**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `UI-UX-SPECIFICATION.md`, `SCREEN-INVENTORY.md`, `../security/RBAC-MATRIX.md`

Navigation is permission-driven: items the user cannot use are hidden, but hiding is
**never** the authorization control (server enforces every action).

---

## 1. Application shell

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [Logo]  Alejandrino Dental Clinic            [Branch: All ▾]  [User ▾]    │  Header
├───────────────┬──────────────────────────────────────────────────────────┤
│  Sidebar      │  Page title                         [Primary actions]     │
│               │  Breadcrumb / context                                    │
│  Dashboard    │  ┌────────────────────────────────────────────────────┐  │
│  Patients     │  │ Content region (tables, forms, calendar, reports)  │  │
│  Appointments │  │                                                    │  │
│  Reservations │  └────────────────────────────────────────────────────┘  │
│  Dentists     │                                                          │
│  Services     │                                                          │
│  Billing      │                                                          │
│  HMO          │                                                          │
│  Reports      │                                                          │
│  Admin ▾      │                                                          │
└───────────────┴──────────────────────────────────────────────────────────┘
```

**Header:** logo, clinic name, **branch selector**, user menu.
**User menu:** display name, role summary, *Account settings*, *Logout*.
**Branch selector:** shows the active branch or "All authorized branches" for users
with consolidated permission. The selection updates scope for lists/calendars; server
still validates scope. It is not a way to gain access.

---

## 2. Sidebar by role

| Item | Super Admin | Owner/Manager | Branch Admin | Secretary | Dentist |
| --- | --- | --- | --- | --- | --- |
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ (own) |
| Patients | ✓ | ✓ | ✓ | ✓ | ✓ (authorized) |
| Appointments | ✓ | ✓ | ✓ | ✓ | ✓ (own schedule) |
| Reservations | — | ✓ | ✓ | ✓ | — |
| Dentists | ✓ | ✓ | ✓ | read | own profile |
| Services | ✓ | ✓ | ✓ | read | read |
| Billing | — | ✓ | ✓ | ✓ | — |
| HMO | — | ✓ | ✓ | ✓ | — |
| Reports | ✓ | ✓ (all) | ✓ (branch) | limited | own utilization |
| Administration | ✓ | limited | branch | — | — |
| Audit logs | ✓ | ✓ (authorized) | branch | — | — |
| System settings | ✓ | — | — | — | — |

Exact permission keys are authoritative in `../security/RBAC-MATRIX.md`; this table is a
UX summary.

### Administration submenu

- Users
- Roles & permissions
- Branches
- System settings
- Audit logs

(Available only to roles with the corresponding permissions.)

---

## 3. Page hierarchy and routes (planned)

| Route | Screen | Primary roles |
| --- | --- | --- |
| `/login` | Login | all (unauthenticated) |
| `/dashboard` | Dashboard | all authenticated |
| `/` | Foundation landing (development status) | public (current Stage 1B) |
| `/branches` | Branch management | Super Admin, Owner |
| `/branches/[id]` | Branch detail/hours/holidays | Super Admin, Owner, Branch Admin |
| `/patients` | Patient list | staff with patient.read |
| `/patients/new` | Patient registration | Secretary, Branch Admin |
| `/patients/[id]` | Patient profile | staff with patient.read |
| `/dentists` | Dentist management | Super Admin, Owner, Branch Admin |
| `/dentists/[id]` | Dentist profile/schedule | same + Dentist (own) |
| `/appointments` | Appointment calendar | staff with appointment.read |
| `/appointments/new` | New reservation | Secretary, Branch Admin |
| `/reservations/queue` | Confirmation queue | Secretary |
| `/services` | Service management | Owner, Branch Admin |
| `/billing` | Billing list | Secretary, Branch Admin, Owner |
| `/billing/[id]` | Invoice & payment | Secretary, Branch Admin, Owner |
| `/billing/refunds` | Refund approvals | Owner/Manager (approver) |
| `/hmo` | HMO management | Secretary, Branch Admin, Owner |
| `/reports` | Reports hub | Owner, Branch Admin, Super Admin |
| `/admin/users` | User management | Super Admin |
| `/admin/audit` | Audit logs | Super Admin, Owner |
| `/settings` | System settings | Super Admin |

---

## 4. Breadcrumbs and context

- Every detail page shows `Area / List / Record`, e.g.,
  `Patients / Juan dela Cruz / Appointments`.
- Contextual actions live in the page header, not hidden in overflow where avoidable.
- The active branch is always visible when the screen is branch-scoped.
- Back navigation preserves filters, search and pagination.

---

## 5. Responsive behavior

| Breakpoint | Shell behavior |
| --- | --- |
| ≥ 1280 px (desktop) | Persistent sidebar, full tables, calendar month/week |
| 768–1279 px (tablet) | Collapsible sidebar (icons + labels on expand), scrollable tables |
| < 768 px (mobile) | Off-canvas drawer navigation, stacked cards/lists, calendar agenda/list view, sticky primary actions |

- Tables become stacked definition lists or horizontally scrollable with a sticky
  first column; no data is hidden without an accessible way to view it.
- Dialogs become full-screen sheets on small screens.
- Touch targets ≥ 44×44 px.

---

## 6. Empty, loading, error and success states

- **Loading:** skeletons for tables/cards; spinners only for short actions.
- **Empty:** explain what will appear and the primary next action.
- **Error:** plain-language message with retry; preserve user input.
- **Success:** inline confirmation plus audit-safe toast; destructive/financial
  successes show the resulting amounts/status.

---

## 7. Keyboard shortcuts (optional, documented)

| Shortcut | Action |
| --- | --- |
| `/` | Focus global search |
| `g p` | Go to Patients |
| `g a` | Go to Appointments |
| `?` | Show shortcut help |

Shortcuts must never be the only way to perform an action and must respect focus
context (do not fire while typing in inputs).