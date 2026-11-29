# ADCMS UI Design System

**Baseline:** ADCMS UI Design Baseline v1.0
**Source:** `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
**Implementation:** `packages/ui/src/tokens.ts`, `apps/web/components/ui`, `apps/web/components/dashboard`

Tokens below were extracted from the approved image and verified against the
implementation screenshots. Image sampling is approximate at anti-aliased edges; the
values below are the canonical implementation tokens.

---

## 1. Color tokens

| Token | Value | Usage |
| --- | --- | --- |
| `sidebar.background` | `#0E2336` | Dark navy sidebar |
| `sidebar.backgroundDeep` | `#0A1B2A` | Sidebar depth/footer |
| `sidebar.foreground` | `#E8F0F6` | Sidebar primary text |
| `sidebar.muted` | `#9FB0C0` | Sidebar secondary text |
| `sidebar.sectionLabel` | `#B7C4D1` | Sidebar group labels |
| `sidebar.activeGradientFrom` | `#0B9B99` | Active item gradient start |
| `sidebar.activeBackground` / `accent.teal` | `#078F8F` | Active nav / primary teal |
| `sidebar.activeGradientTo` | `#067F80` | Active item gradient end |
| `page.background` | `#FAFBFD` | Workspace background |
| `page.headerBackground` | `#F0F5F9` | Header background |
| `page.card` | `#FFFFFF` | Cards |
| `page.cardTint` | `#F7FCFD` | Soft teal card tint (optional) |
| `page.border` | `#E2E8F0` | Borders/dividers |
| `page.text` | `#0B1F33` | Primary text |
| `page.textMuted` | `#64748B` | Secondary text |
| `accent.chart` | `#329E98` | Weekly chart bars |
| `accent.chartGrid` | `#E6EDF3` | Chart grid lines |
| `accent.tealSoft` | `#DFF3F7` | Quick-action tiles |

### KPI icon backgrounds

| Token | Value | Used for |
| --- | --- | --- |
| `kpi.teal` | `#E1FAFB` | Today's Appointments |
| `kpi.orange` | `#FEF3C7` | Pending Reservations |
| `kpi.blue` | `#E0F2FE` | Available Dentists |
| `kpi.green` | `#DCFCE7` | Today's Collections |
| `kpi.pink` | `#FCE7F3` | Outstanding Balances |
| `kpi.purple` | `#EDE9FE` | Pending HMO Claims |

### Status tokens

| Status | Background | Text |
| --- | --- | --- |
| Success / Checked In | `#DCFCE7` | `#166534` |
| Warning / In Progress / For Confirmation | `#FEF3C7` | `#92400E` |
| Info / Confirmed | `#DBEAFE` | `#1E40AF` |
| Purple / Scheduled | `#EDE9FE` | `#5B21B6` |
| Neutral | `#F1F5F9` | `#475569` |
| Danger | `#FEE2E2` | `#991B1B` |

Never convey status by color alone: every status also has a text label.

---

## 2. Typography

- **Family:** Poppins, loaded through `next/font/google` with `display: swap`.
- Fallback: `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`.
- Weights: 400, 500, 600, 700, 800.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Page title ("Dashboard") | 32px / 40px | 700 |
| Page subtitle | 14px / 20px | 400 |
| Section title | 18px / 26px | 700 |
| KPI label | 12px / 16px | 500 |
| KPI value | 24px / 28px | 700 |
| Card title | 14px / 20px | 600 |
| Table body | 13px / 18px | 400–600 |
| Navigation | 15px / 22px | 500 |
| Sidebar group label | 11px / 16px, uppercase, `0.18em` | 600 |
| Status chip | 11px / 16px | 600 |
| Footer/disclaimer | 12px / 16px | 400 |

Numbers/financial amounts use Poppins tabular-like spacing and never wrap inside KPI
cards.

---

## 3. Layout and spacing

| Token | Value | Notes |
| --- | --- | --- |
| Sidebar width | `300px` desktop | 18% of 1672px reference; 0.1794 ratio |
| Sidebar width (narrow) | `264px` | Tablet adaptation |
| Header height | `66px` (rendered 67px with border) | Reference 70px ratio |
| Page padding | `32px` desktop; 16–24px mobile | `px-4 sm:px-6 lg:px-8` |
| Content max width | `1372px` | 1672 − 300 sidebar |
| KPI card min height | `130–136px` | Six across at reference width |
| Card radius | `16px` | Cards |
| Control radius | `10px` | Buttons/inputs |
| Chip radius | `9999px` | Statuses |
| Grid gaps | 12–20px | KPI/table/chart spacing |
| Card shadow | `0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.05)` | Subtle |

### Reference composition (1672×941)

- 300px sidebar; 1372px workspace.
- 66–67px header.
- Page title block then 6 KPI cards in one row.
- Row 1: Today's Appointments (≈68–70% width) + Quick Actions.
- Row 2: Pending Reservations (≈50%) + Weekly Appointments chart (≈50%).
- Footer across the workspace.

Responsive:

| Breakpoint | Behaviour |
| --- | --- |
| ≥1536px | 6 KPI columns; row ratios as reference |
| 1280–1535px | 3 KPI columns (2 rows) to protect readability |
| 768–1279px | 2 KPI columns; table scrolls horizontally; sidebar collapses |
| <768px | Off-canvas sidebar, stacked cards, horizontal table scroll, stacked chart |

At mobile the page itself must not scroll horizontally; only the table scroll container
may scroll.

---

## 4. Component tokens and structure

### App shell

- Fixed navy sidebar (300px) at desktop, off-canvas drawer below `lg`.
- Sticky light header (`#F0F5F9`) with branch selector, bell + red badge, user avatar,
  name, role and chevron.
- Workspace background `#FAFBFD`; cards white with 16px radius.
- Profile dropdown: account settings + **Logout** (logout is present but disabled/preview
  until authentication exists).

### KPI card

- Pastel icon tile 44–48px, rounded 12px.
- Label (12px), value (24px bold, no wrap), optional trend/detail text.
- Six tones: teal, orange, blue, green, pink, purple.
- Inputs from actual backend when implemented; otherwise clearly labelled synthetic
  preview or empty/unavailable state.

### Today's Appointments table

- Section header with calendar icon and date.
- Light header row (`#F1F5F9`), compact rows, horizontal scroll on narrow screens.
- Columns: Time, Patient ID, Patient Name, Branch, Dentist, Service, Status, actions.
- Status chips use semantic tokens; row actions disabled in preview.

### Quick Actions

- 2×2 grid of soft-teal tiles (`#DFF3F7`) with teal line icons.
- Actions: Register Patient, New Reservation, Book Appointment, Record Payment.
- Preview actions report that their backend module is unavailable; they do not navigate
  to fake screens.

### Pending Reservations

- Rows with circular user icon, patient name, service, time, amber "For Confirmation"
  chip, disabled row actions.
- "View All" present but disabled until the module is implemented.

### Weekly Appointments chart

- Accessible SVG bar chart, 0–40 grid, teal bars, value labels, day/date labels.
- Data is synthetic preview data; chart exposes a text alternative for screen readers.

### Header controls

- Branch selector: white pill, teal building icon, current branch, chevron.
- Notification bell with red count badge.
- Avatar (initials), name, role, profile chevron.
- Dropdowns close on Escape, outside pointer, or selection; keyboard operable.

---

## 5. Data integrity rule

The dashboard is a **visual baseline preview**. Synthetic values must be identified as
synthetic. When backend modules are implemented, replace preview values with API-derived
data, loading skeletons, empty states and error/unavailable states. Never present
illustrative numbers as operational clinic data.

---

## 6. Implementation map

| Concern | File |
| --- | --- |
| Tokens | `packages/ui/src/tokens.ts` (`dashboardTokens`, `dashboardStatusStyles`) |
| Card/Button/Status/KPI/Section | `apps/web/components/ui/*` |
| Shell/sidebar/header/dropdowns | `apps/web/components/dashboard/dashboard-shell.tsx` |
| Dashboard page | `apps/web/app/dashboard/page.tsx` |
| Preview data | `apps/web/lib/dashboard-preview.ts` |
| Global theme/font | `apps/web/app/globals.css`, `apps/web/app/layout.tsx` |
| Visual evidence | `docs/evidence/ui-baseline-v1/` |
