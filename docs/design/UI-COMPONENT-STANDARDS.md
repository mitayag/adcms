# ADCMS UI Component Standards

**Baseline:** ADCMS UI Design Baseline v1.0
**Source of truth:** `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
**Related:** `UI-DESIGN-SYSTEM.md`, `UI-ACCEPTANCE-CRITERIA.md`

These standards apply to every current and future ADCMS module. Use the existing
components before creating new ones. Visual choices must trace to the approved baseline.

---

## 1. General rules

1. Do not introduce a new palette, font family, radius, shadow or icon style outside the
   design tokens.
2. Use semantic status text + color; never color alone.
3. Use the shared shell/sidebar/header for all authenticated modules.
4. Use Poppins and the approved type scale; do not substitute a generic dashboard font.
5. Use 16px cards, 10px controls and pill statuses.
6. Use whitespace and alignment instead of decorative cards/borders.
7. All interactive elements must be keyboard operable with visible focus.
8. All data-bearing components must implement loading, empty, error and unavailable
   states. Preview/synthetic data must be labelled.
9. Do not add confirmation dialogs for harmless navigation; use them for destructive or
   financially consequential actions when those modules exist.
10. No fake operational data. Synthetic preview data is allowed only for UI evidence and
    must be clearly labelled.

---

## 2. Components

### 2.1 `Card`

**Location:** `apps/web/components/ui/card.tsx`

- White surface, `#E2E8F0` border, 16px radius, subtle shadow.
- Always fills its grid cell (`w-full min-w-0`).
- Usage: KPI cards, section containers, dialogs/panels.
- Do not nest cards inside cards unnecessarily.

### 2.2 `Button`

**Location:** `apps/web/components/ui/button.tsx`

| Variant | Appearance | Use |
| --- | --- | --- |
| `primary` | Teal `#078F8F`, white text | Primary action when implemented |
| `secondary` | White, border, dark text | Secondary actions |
| `ghost` | Transparent, muted text | Low-emphasis actions |
| `quick` | Soft teal `#DFF3F7` | Quick-action tiles |

- Padding 10×16px; radius 10px; font 14px/600.
- Hover/focus/disabled states are required.
- Disabled buttons must explain why (tooltip/adjacent note) when action is unavailable.
- Minimum touch target 44×44px on touch layouts.

### 2.3 `StatusBadge`

**Location:** `apps/web/components/ui/status-badge.tsx`

Tones: `success`, `warning`, `info`, `purple`, `neutral`, `danger`.

- Pill, 11px/600, 10×8px padding, `whitespace-nowrap`.
- Required states: Checked In (success), In Progress/For Confirmation (warning),
  Confirmed (info), Scheduled (purple), Cancelled/No-show (danger/neutral).
- Text is always present; tooltips may add context.
- Do not use status colors as room/background colors.

### 2.4 `KpiCard`

**Location:** `apps/web/components/ui/kpi-card.tsx`

- Pastel icon tile + label + value + optional detail/trend.
- Tones: teal, orange, blue, green, pink, purple.
- Values must not wrap; use tabular financial formatting from shared utilities when
  backend data exists.
- Six cards in one row at ≥1536px; 3 at 1280–1535px; 2 on tablets; 1 on small phones.
- Unavailable backend: show `—`, `Unavailable`, or an empty-state note; never invent
  operational values.
- Synthetic preview values must be labelled at page level.

### 2.5 `SectionHeader`

**Location:** `apps/web/components/ui/section-header.tsx`

- Icon + section title + optional meta date/range + optional action.
- Title 18px/700; meta 14px muted; action teal text.
- Actions that are not implemented must be disabled with a title/explanation.

### 2.6 `DashboardShell`

**Location:** `apps/web/components/dashboard/dashboard-shell.tsx`

- Fixed 300px navy sidebar (desktop), off-canvas drawer (mobile).
- Header 66px: menu button (mobile), branch selector, notifications, user menu.
- Sidebar logo: tooth mark + “Alejandrino Dental Clinic” + “Management System (ADCMS)”.
- Navigation order and group labels follow the approved image:
  - Clinic Operations: Dashboard, Reservations, Appointments, Patients, Dentists,
    Dentist Scheduling, Dental Services.
  - Financial: Billing & Payments, HMO Management.
  - Administration: Branches, Reports, Users & Roles, Audit Logs, Settings.
- Active item: teal gradient, white text, 10px radius.
- Unimplemented items remain visible but report “not implemented”; they must not link to
  fake pages.
- Profile dropdown contains Account settings and **Logout**. Logout is present but
  disabled/preview until authentication exists.

### 2.7 `AppointmentsTable`

**Location:** `apps/web/components/dashboard/appointments-table.tsx`

- Section card with header/date/action.
- Compact header row; no zebra striping required.
- Columns: Time, Patient ID, Patient Name, Branch, Dentist, Service, Status, actions.
- Horizontal scroll inside the card on narrow screens; the page must not overflow.
- Table has a caption (screen-reader only) and semantic `th` scopes.
- Row actions are disabled in preview.

### 2.8 `QuickActions`

**Location:** `apps/web/components/dashboard/quick-actions.tsx`

- 2×2 soft-teal tiles with teal line icons and labels.
- Actions are visible for visual parity but report that the backend module is not
  implemented; do not navigate to fake functionality.
- Status text via `role="status"` and `aria-live="polite"`.

### 2.9 `PendingReservations`

**Location:** `apps/web/components/dashboard/pending-reservations.tsx`

- Compact list with avatar, patient, service, time, status chip and disabled actions.
- “View All” disabled until reservations are implemented.
- Truncate long text with accessible full text (title/aria-label).

### 2.10 `WeeklyAppointmentsChart`

**Location:** `apps/web/components/dashboard/weekly-appointments-chart.tsx`

- Accessible SVG with `role="img"`, descriptive `aria-label`, and screen-reader caption.
- Teal bars, light grid, value labels, day/date labels.
- Do not use red/green alone to encode data; the chart is single-series in v1.0.
- When backend data exists, show loading/empty/error states and the same chart geometry.

### 2.11 Dropdowns and menus

- Branch selector and profile menu use `aria-haspopup="menu"`, `aria-expanded`, and
  `role="menu"`/`menuitem`.
- Close on Escape, outside pointer, and selection.
- Visible focus ring; disabled items are not focus traps.
- No authentication/session claim is made by the preview dropdowns.

### 2.12 Forms, tables, dialogs (future modules)

- Use the same border/radius/typography tokens.
- Labels above fields; errors linked with `aria-describedby`; required indicators.
- Tables use the same header/status/action patterns.
- Destructive/financial confirmations show record, amount and consequence.
- Empty/loading/error/unavailable states are mandatory.

---

## 3. Accessibility standards

- WCAG 2.1 AA target for the staff application.
- Every icon-only button has an accessible name.
- Focus visible; no keyboard traps; skip link to `#main-content`.
- Status conveyed by text + color.
- Table has caption and header associations.
- Profile/branch menus keyboard operable.
- Touch targets ≥44px on mobile.
- Respect reduced motion; no essential animation.
- At 200% zoom, content remains usable and no page-level horizontal scroll.

---

## 4. Definition of UI done

A UI change is done only when:

- It matches the approved baseline or an approved deviation.
- Tokens/components are reused; no one-off colors.
- Loading/empty/error/unavailable states exist where data is involved.
- Keyboard and screen-reader behavior verified.
- Responsive screenshots captured at reference and mobile widths.
- Visual regression/screenshot evidence saved under `docs/evidence/ui-baseline-v1/`.
- No operational data is fabricated.
