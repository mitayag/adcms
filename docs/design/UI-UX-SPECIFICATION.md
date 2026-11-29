# UI/UX Specification

> **Visual status:** Superseded for visual style by **ADCMS UI Design Baseline v1.0** (`UI-DESIGN-SOURCE-OF-TRUTH.md`). Functional UX rules below remain valid; `UI-DESIGN-SYSTEM.md`, `UI-COMPONENT-STANDARDS.md` and `UI-ACCEPTANCE-CRITERIA.md` now govern visual implementation.


**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `BRANDING-GUIDELINES.md`, `NAVIGATION-STRUCTURE.md`, `SCREEN-INVENTORY.md`, `WORKFLOW-WIREFRAMES.md`

---

## 1. Design principles

1. **Clinical clarity over decoration.** Dense but legible information for staff who
   work quickly. Avoid generic/excessive dashboard cards.
2. **One source of truth per screen.** Show the current status, branch and amounts
   unambiguously.
3. **Safety for consequential actions.** Financial and destructive actions require
   explicit confirmation and show the effect.
4. **Progressive disclosure.** Show essentials; reveal advanced detail on demand.
5. **Accessible by default.** WCAG 2.1 AA target, keyboard-first, semantic status.
6. **Responsive.** Usable on desktop, tablet and mobile; no lost functionality.

---

## 2. Layout system

- **App shell:** persistent sidebar (desktop), header with branch selector and user
  menu, content area with page title, actions and breadcrumb. See
  `NAVIGATION-STRUCTURE.md`.
- **Grid:** 12-column responsive grid; content max-width for reading forms; full-width
  for tables/calendars.
- **Spacing:** 4/8/12/16/24/32/48 px scale.
- **Surfaces:** neutral-50 background, white content surfaces, subtle borders.
- **Typography:** see branding guidelines; tabular numerals in tables.

---

## 3. Core components

| Component | Requirements |
| --- | --- |
| Data table | Sortable columns (allow-listed), search, filters, pagination, column visibility, sticky header; accessible caption and row actions |
| Filter bar | Chips + inputs; "Clear all"; reflects URL state for shareable/bookmarkable views |
| Form | Label above field, required indicator, helper text, inline validation, error summary; server errors mapped to fields |
| Status chip | Semantic color + text + icon; never color alone |
| Date/time picker | Asia/Manila display, timezone-explicit, prevents invalid ranges |
| Calendar | Month/week/day/agenda; color+label statuses; drag is guarded (reschedule re-checks) |
| Money input | Decimal string, PHP, exact; no floats; shows computed totals |
| Confirmation dialog | Names the action, record and amount; destructive styling; requires explicit confirm |
| Drawer/sheet | Detail/edit on mobile; preserves context |
| Toast | Non-blocking success/error; financial outcomes include amount/status |
| Empty state | Explains what will appear + primary action |
| Skeleton | Replaces spinners for tables/cards |
| Pagination | Cursor-based; shows range and total where available |

---

## 4. Screen-level patterns

### 4.1 Lists
- Search first, then filters, then table.
- Show the active branch scope in the page header.
- Row click opens detail; explicit action buttons for destructive/financial operations.
- Bulk actions are avoided for financial records.

### 4.2 Forms
- Group related fields (identity, contact, clinical, financial).
- Required fields marked; optional fields not cluttered.
- Validate on blur and on submit; never block typing.
- Server is authoritative; client validation is UX only.
- Financial forms show a live summary (charges, discount, deposit, balance).

### 4.3 Appointment calendar
- Default view: week (desktop), agenda/list (mobile).
- Dentist columns or resource lanes; branch filter.
- Status legend always visible with text labels.
- Clicking a slot opens new reservation with the slot prefilled.
- Drag/reschedule opens a confirmation that revalidates availability; conflicts are
  shown, never silently applied.

### 4.4 Financial breakdown
- Show: charges (line items), discounts, adjustments, reservation deposit applied,
  payments by method, refunds, HMO coverage, patient balance, HMO receivable.
- Amounts right-aligned, tabular figures, currency `₱` + `PHP`.
- Distinguish "payment acknowledgment" from "tax invoice" in copy.
- Posted transactions are read-only; corrections are explicit reversal/refund actions.

### 4.5 Status indicators
- Appointment status: Pending payment, Pending confirmation, Confirmed, Checked in,
  In progress, Completed, Cancelled, Rejected, No-show, Expired.
- Payment status and refund status are shown **separately** from appointment status.
- Use label + icon + color; define a visible legend.

---

## 5. States and feedback

| State | Behavior |
| --- | --- |
| Loading | Skeletons; disable duplicate submit |
| Empty | Helpful copy and primary action |
| Error | Plain-language, retry, preserve input, request ID for support |
| Success | Inline confirmation; financial success shows resulting balance/status |
| Forbidden | Explain lack of permission without leaking existence of restricted data |
| Conflict | Explain the slot/record changed; offer alternatives |
| Offline/network | Retry affordance; no silent failure |

---

## 6. Confirmation and safety

Require confirmation dialogs for:

- Cancelling or rejecting an appointment.
- Issuing a refund, voiding a payment, applying a discount/adjustment.
- Deactivating a branch, service, or user.
- Merging duplicate patients (authorized, with before/after).

Dialogs state the record, amount (where applicable), consequence and whether the action
is reversible. Destructive buttons use danger styling and are not the default focus.

---

## 7. Accessibility

- WCAG 2.1 AA target.
- Semantic HTML landmarks; logical heading order.
- All inputs labeled; errors linked via `aria-describedby`.
- Visible focus ring; no keyboard traps; skip-to-content link.
- Status conveyed by text + icon, not color alone.
- Contrast verified for semantic tokens (see branding).
- Support 200% zoom and reduced motion.
- Tables have captions and header associations.

---

## 8. Responsiveness

| Screen class | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Lists/tables | Full table | Scroll + sticky first column | Stacked cards or scroll |
| Calendar | Week/month | Week/day | Agenda/list |
| Forms | Two-column groups | Two-column | Single column |
| Dialogs | Centered modal | Modal | Full-screen sheet |
| Sidebar | Persistent | Collapsible | Drawer |

---

## 9. Content and microcopy

- Use domain language: patient, appointment, reservation, invoice, payment, refund,
  HMO claim, receivable, settlement.
- Amounts always include currency and are exact (e.g., `₱1,250.00`).
- Timestamps show date/time and `Asia/Manila` where ambiguity is possible.
- Avoid blaming language; state what happened and the next step.
- Distinguish acknowledgment vs official invoice explicitly.

---

## 10. Usability acceptance

- A secretary can register a patient, create a reservation, record a fee, confirm, and
  record a payment without leaving the keyboard.
- A conflicting slot is clearly explained and offers alternatives.
- A refund cannot be posted without authorization and shows the eligible balance.
- A branch user never sees another branch's records; cross-branch users see the active
  scope clearly.
- All critical flows pass accessibility checks and responsive layouts (TC-UI-*).