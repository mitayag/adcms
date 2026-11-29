# ADCMS UI Design Baseline v1.0 — Implementation Report

**Project:** Alejandrino Dental Clinic Management System (ADCMS)
**Baseline:** ADCMS UI Design Baseline v1.0
**Date:** 2026-11-29
**Implementation route:** `/dashboard`
**Running preview:** `http://localhost:8080/dashboard`

---

## 1. Executive summary

The project-owner-approved dashboard mock-up has been preserved, registered as the
official visual source of truth, documented as a design system, and implemented as a
responsive dashboard preview.

Delivered:

- Approved image preserved at `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
  (1672×941; SHA-256 `5d6c967f…8876c6`).
- UI source-of-truth, design-system, component-standard, acceptance-criteria and
  requirements-to-UI traceability documents.
- Extracted dashboard tokens (navy sidebar, teal accent, light workspace, Poppins,
  spacing, radii, shadows, KPI/status colors).
- `/dashboard` with header, branch selector, notifications, profile menu with Logout,
  navy sidebar/navigation, six KPI cards, appointment table, quick actions, pending
  reservations and weekly chart.
- Reusable UI primitives and responsive mobile drawer.
- Screenshot evidence and structural comparison against the approved image.
- Playwright visual regression baseline and dashboard unit/E2E tests.

**Classification:** **UI DESIGN BASELINE v1.0 COMPLETE WITH ADVISORIES.**

The visual baseline is complete for the dashboard preview. Authentication, RBAC, branch
enforcement, database schema and business modules are **not implemented**; dashboard data
is explicitly synthetic/illustrative. No Stage 2 business functionality was added.

---

## 2. Approved baseline and asset preservation

| Item | Value |
| --- | --- |
| Baseline ID | `ADCMS-UI-BASELINE-v1.0` |
| Approval date | 2026-11-29 |
| Image | `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png` |
| Dimensions | 1672 × 941 |
| SHA-256 | `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6` |
| Original file | Preserved; not regenerated/recolored/cropped |

The image is the visual authority. Preliminary Stage 0 wireframes are retained for
functional intent only and are explicitly marked as superseded for visual style.

---

## 3. Design system extracted

### Colors

| Role | Value |
| --- | --- |
| Sidebar | `#0E2336` |
| Sidebar deep | `#0A1B2A` |
| Active nav gradient | `#0B9B99 → #078F8F → #067F80` |
| Primary teal | `#078F8F` |
| Chart teal | `#329E98` |
| Workspace | `#FAFBFD` |
| Header | `#F0F5F9` |
| Card | `#FFFFFF` |
| Border | `#E2E8F0` |
| Primary text | `#0B1F33` |
| Muted text | `#64748B` |
| Quick-action tile | `#DFF3F7` |

KPI pastels: teal `#E1FAFB`, orange `#FEF3C7`, blue `#E0F2FE`, green `#DCFCE7`,
pink `#FCE7F3`, purple `#EDE9FE`.
Statuses: success `#DCFCE7/#166534`; warning `#FEF3C7/#92400E`; info `#DBEAFE/#1E40AF`;
purple `#EDE9FE/#5B21B6`.

### Typography

- Poppins via `next/font/google`; fallback system sans.
- Page title 32/40 bold; subtitle 14/20; section title 18/26; KPI value 24/28;
  table 13/18; nav 15/22; group labels 11/16 uppercase.

### Layout

- Sidebar **300px** at reference width → measured **0.1794** ratio (reference 0.1794).
- Header **67px** including border (reference ratio 0.0701; measured 0.0712).
- Content max width 1372px; card radius 16px; control radius 10px; chip radius full.
- Six KPI cards in one row at 1672px; 3 at 1280–1535px; 2 tablet; 1 phone.
- Card shadow: `0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.05)`.

Tokens are centralized in `packages/ui/src/tokens.ts`
(`dashboardTokens`, `dashboardStatusStyles`).

---

## 4. Components implemented

| Component | Location |
| --- | --- |
| Card | `apps/web/components/ui/card.tsx` |
| Button | `apps/web/components/ui/button.tsx` |
| StatusBadge | `apps/web/components/ui/status-badge.tsx` |
| KpiCard | `apps/web/components/ui/kpi-card.tsx` |
| SectionHeader | `apps/web/components/ui/section-header.tsx` |
| DashboardShell/sidebar/header/dropdowns | `apps/web/components/dashboard/dashboard-shell.tsx` |
| KPI grid | `apps/web/components/dashboard/kpi-grid.tsx` |
| Appointments table | `apps/web/components/dashboard/appointments-table.tsx` |
| Quick actions | `apps/web/components/dashboard/quick-actions.tsx` |
| Pending reservations | `apps/web/components/dashboard/pending-reservations.tsx` |
| Weekly chart | `apps/web/components/dashboard/weekly-appointments-chart.tsx` |
| Page/layout/loading/error | `apps/web/app/dashboard/` |

---

## 5. Dashboard implemented

- Header: branch selector (preview), notification bell with badge, avatar, name, role,
  profile dropdown containing Account settings and **Logout**.
- Sidebar: clinic logo mark/wordmark, Dashboard active, Clinic Operations, Financial and
  Administration groups in approved order.
- Six KPI cards: Today's Appointments, Pending Reservations, Available Dentists, Today's
  Collections, Outstanding Balances, Pending HMO Claims.
- Today's Appointments table with time, patient ID/name, branch, dentist, service, status.
- Quick Actions 2×2 tiles.
- Pending Reservations list with For Confirmation statuses.
- Weekly Appointments accessible SVG bar chart.
- Responsive mobile drawer; table scrolls inside card; no page overflow.
- Loading skeleton and error state for the dashboard route.
- Preview disclosure pill and footer.

---

## 6. Data integrity and unimplemented actions

- All dashboard values/names are **synthetic illustrative preview data**, declared in
  `apps/web/lib/dashboard-preview.ts` and labelled visibly.
- No patient or financial backend records are displayed.
- Unimplemented nav items, branch switching, notifications, account settings, logout and
  quick actions report “not implemented” instead of faking functionality.
- The profile Logout item is present but disabled/preview; authentication does not exist.
- No API/database contract changes were made for visual purposes.

---

## 7. Visual comparison

Reference: `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
Implementation: `docs/evidence/ui-baseline-v1/dashboard-1672x941.png`
Side-by-side: `docs/evidence/ui-baseline-v1/reference-vs-implementation.png`

| Metric | Reference | Implementation |
| --- | --- | --- |
| Viewport | 1672×941 | 1672×941 |
| Sidebar | 300px / 0.1794 | 300px / 0.1794 |
| Header | ≈66px / 0.0701 | 67px / 0.0712 |
| KPI cards | 6 in one row | 6 |
| Appointment rows | 5 | 5 |
| Pending reservations | 3 | 3 |
| Chart | 7 bars, 0–40 grid | 7 bars, 0–40 grid |
| Font | Poppins-style rounded sans | Poppins loaded |
| Page horizontal overflow | None | None |
| Console/page/5xx errors | None | 0/0/0 |

Full-page height is ≈947px (6px over the reference), and the viewport capture is exactly
1672×941. Differences are content/data and minor icon/text rendering, not layout.

---

## 8. Responsive and accessibility verification

- Mobile 390×844: page scrollWidth = innerWidth = 390 (no page overflow); sidebar becomes
  a drawer; KPI cards stack; table scrolls inside its card; chart/reservations stack.
- Keyboard: skip link is the first Tab stop; profile/branch menus close on Escape.
- Semantic H1, table caption/headers, `aria-label` on icon buttons, `role="img"` chart
  description, status text + color.
- Reduced-motion: `prefers-reduced-motion: reduce` matched, 0 running animations.
- 200% zoom approximation (836×471 CSS viewport): no horizontal overflow.
- **Contrast advisory:** teal link text and white-on-teal active nav measure **3.94:1**,
  below WCAG AA normal-text 4.5:1. This is inherited from the approved mock-up palette;
  no visual change was made without owner approval. Proposed remediation: use
  `#066F73` for small teal text and a darker active-nav background, or accept as a
  documented visual-baseline deviation.
- Full NVDA/JAWS/VoiceOver testing and colorblind simulation remain pending.
- Role/branch enforcement cannot be verified because Stage 2B is not implemented.

---

## 9. Test results

| Test | Result |
| --- | --- |
| Web dashboard unit tests | PASS — 3 tests (page structure, preview rows, disclosure) |
| Web UI package tests | PASS — 4 tests |
| Full unit/API suite | PASS — 44 tests |
| Integration tests | PASS — 2 tests |
| Dashboard Playwright | PASS — 5 tests (structure, profile menu, responsive, keyboard, visual) |
| Full Playwright suite (host) | PASS — 10 tests (landing, health, dashboard) |
| Container Playwright suite | PASS — 9 passed, 1 host-specific visual snapshot skipped |
| Visual regression baseline | PASS — `tests/e2e/dashboard.spec.ts-snapshots/` |
| Typecheck / lint / format | PASS (final verification) |
| Production build | PASS |
| Accessibility checks | PASS (semantics/keyboard/zoom/reduced motion); contrast advisory |
| Docker web image rebuild | PASS; dashboard served at 8080 |

No test was skipped to obtain a pass except the host-specific visual snapshot in
container E2E (`E2E_EXTERNAL=1`), which is explicitly skipped because pixel rendering
differs across environments; the host visual regression passes.

---

## 10. Requirements traceability

`docs/design/UI-REQUIREMENTS-TRACEABILITY.md` maps all relevant UI modules/requirements.
**No functional requirement status changed.** The preview implements the visual shell and
dashboard composition; operational requirements remain not implemented pending Stage 2B+.

---

## 11. Modified/created files

Created:

- `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
- `docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md`
- `docs/design/UI-DESIGN-SYSTEM.md`
- `docs/design/UI-COMPONENT-STANDARDS.md`
- `docs/design/UI-ACCEPTANCE-CRITERIA.md`
- `docs/design/UI-REQUIREMENTS-TRACEABILITY.md`
- `docs/reports/UI-DESIGN-BASELINE-V1-REPORT.md`
- `docs/evidence/ui-baseline-v1/*` (screenshots, JSON metrics, comparison)
- `apps/web/app/dashboard/{layout,page,loading,error}.tsx`
- `apps/web/components/dashboard/*`, `apps/web/components/ui/*`
- `apps/web/lib/dashboard-preview.ts`, `apps/web/lib/cn.ts`
- `apps/web/test/dashboard.test.tsx`, `tests/e2e/dashboard.spec.ts`
- `scripts/verify-ui-baseline.mjs`

Modified:

- `apps/web/app/layout.tsx` (Poppins), `apps/web/app/globals.css` (tokens/font)
- `apps/web/app/page.tsx` (dashboard link), `apps/web/test/page.test.tsx`,
  `apps/web/test/setup.ts`
- `packages/ui/src/tokens.ts`, `tokens.test.ts`
- `apps/web/package.json` + `pnpm-lock.yaml` (lucide-react)
- Project docs: README, AGENTS, CHANGELOG, PROJECT-STATUS, PROJECT-ROADMAP,
  IMPLEMENTATION-PLAN, RTM notes, screen/navigation/branding/wireframe notices.

No commit or push was performed.

---

## 12. Advisories and limitations

1. Dashboard data is synthetic and labelled; it is not operational clinic data.
2. Authentication, RBAC, branch enforcement, user management, login/logout and business
   modules remain unimplemented (Stage 2B/3+).
3. Branch selector and role indicator are visual previews; access is not enforced.
4. Quick actions and sidebar modules are honest placeholders; no fake pages were created.
5. Visual comparison is structural/screenshot-based; a manual owner review is still
   recommended for icon/typography nuance.
6. Full WCAG audit (screen reader, 200% zoom, reduced motion) remains pending.
7. The approved baseline uses Poppins and the new navy/teal palette; this supersedes the
   Stage 0 *proposed* palette for application UI; the official logo asset is unchanged.
8. GitHub remote/push remains blocked by the existing public repo; no deployment was done.
9. The dashboard preview is served by the local production-like stack; no production
   readiness is claimed.

---

## 13. Running system

- Frontend/dashboard: **http://localhost:8080/dashboard**
- Landing: http://localhost:8080
- API: http://localhost:8080/api/v1
- Health: http://localhost:8080/api/v1/health
- Containers: all six `adcms-local-*` healthy (`restart: unless-stopped`).

The application remains running for manual review.

---

## 14. Final classification

**UI DESIGN BASELINE v1.0 COMPLETE WITH ADVISORIES.**

The approved visual baseline is preserved, documented and implemented for the dashboard
preview. Operational authentication, role/branch enforcement, backend data and business
modules remain future authorized stages; no production readiness is claimed.
