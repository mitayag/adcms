# ADCMS UI Acceptance Criteria

**Baseline:** ADCMS UI Design Baseline v1.0
**Reference:** `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png` (1672×941)
**Implementation:** `/dashboard`

---

## 1. Visual acceptance (reference viewport 1672×941)

| ID | Criterion | Target | Verified result |
| --- | --- | --- | --- |
| V-01 | Approved asset preserved | SHA-256 `5d6c967f…8876c6`, 1672×941 | PASS |
| V-02 | Sidebar background | `#0E2336` | PASS |
| V-03 | Sidebar width | 300px / 0.179 ratio | PASS — 300px, 0.1794 |
| V-04 | Active nav | Teal gradient `#0B9B99 → #067F80` | PASS |
| V-05 | Header | Light `#F0F5F9`, 66–67px | PASS — 67px, 0.0712 (reference 0.0701) |
| V-06 | Workspace | Light `#FAFBFD`, white cards | PASS |
| V-07 | KPI row | 6 cards, one row at reference width | PASS — 6 |
| V-08 | KPI card height | ≈130–136px | PASS |
| V-09 | Primary teal | `#078F8F` | PASS |
| V-10 | Chart teal | `#329E98` | PASS |
| V-11 | Typography | Poppins, approved scale | PASS — computed Poppins |
| V-12 | Table | Compact rows, 5 rows, status chips | PASS — 5 rows |
| V-13 | Quick actions | 2×2 soft-teal tiles | PASS |
| V-14 | Pending reservations | 3 rows, For Confirmation chips | PASS |
| V-15 | Weekly chart | 7 bars, 0–40 grid, value labels | PASS |
| V-16 | Header controls | Branch selector, bell+badge, avatar/name/role/chevron | PASS — preview |
| V-17 | Profile menu | Account settings + Logout | PASS — present, preview-only |
| V-18 | Footer | Clinic name + illustrative-data note | PASS |
| V-19 | No page horizontal overflow | Desktop and mobile | PASS |
| V-20 | Console/page/5xx errors | None | PASS — 0/0/0 |

Measured evidence: `docs/evidence/ui-baseline-v1/verification.json`.

---

## 2. Responsive acceptance

| ID | Criterion | Verified result |
| --- | --- | --- |
| R-01 | Mobile 390×844 has no page-level horizontal scroll | PASS — scrollWidth 390 = innerWidth 390 |
| R-02 | Sidebar collapses to drawer/menu below `lg` | PASS — menu button and drawer |
| R-03 | KPI cards stack on mobile | PASS |
| R-04 | Table scrolls inside its card, not the page | PASS |
| R-05 | Quick actions remain usable/visible | PASS |
| R-06 | Chart and reservations stack | PASS |
| R-07 | Tablet/desktop layouts adapt without loss of function | PASS by CSS breakpoints; capture evidence |

---

## 3. Accessibility acceptance

| ID | Criterion | Status |
| --- | --- | --- |
| A-01 | H1 present and unique page title | PASS |
| A-02 | Icon-only buttons have accessible names | PASS |
| A-03 | Profile/branch menus use menu semantics and Escape close | PASS |
| A-04 | Status conveyed by text + color | PASS |
| A-05 | Table has caption and header scopes | PASS |
| A-06 | Keyboard focus visible and operable | PASS — skip link first, menus operable |
| A-07 | Mobile menu button/drawer accessible | PASS |
| A-08 | Skip link to `#main-content` | PASS |
| A-09 | Reduced motion / 200% zoom approximation | PASS — 0 animations; 836px viewport no overflow |
| A-10 | Screen-reader chart alternative | PASS — `role="img"` + label + caption |
| A-11 | Text/background contrast | **PARTIAL** — teal link/white-on-teal 3.94:1; owner review required |

---

## 4. Data-integrity acceptance

| ID | Criterion | Status |
| --- | --- | --- |
| D-01 | Dashboard clearly labelled as synthetic preview | PASS — page pill + footer |
| D-02 | No operational patient/financial data invented | PASS |
| D-03 | Unimplemented actions report unavailable; no fake navigation | PASS — quick actions/nav/logout |
| D-04 | Backend data used when modules exist | NOT APPLICABLE — no business modules in Stage 1B |
| D-05 | Loading/empty/error states defined | PARTIAL — dashboard loading/error; data empty states future |
| D-06 | No API/database contract changes for visuals | PASS |

---

## 5. Role and branch acceptance

| ID | Criterion | Status |
| --- | --- | --- |
| RB-01 | Branch selector visible | PASS — UI preview |
| RB-02 | Role indicator visible | PASS — UI preview |
| RB-03 | Branch-scoped data enforced | NOT IMPLEMENTED — Stage 2B |
| RB-04 | Role-based navigation enforced | NOT IMPLEMENTED — Stage 2B |
| RB-05 | Logout works | NOT IMPLEMENTED — authentication absent; item present/disabled |

These are not failures of the visual baseline; they are unimplemented Stage 2B
functions. The UI must not claim them as operational.

---

## 6. Visual regression acceptance

| ID | Criterion | Status |
| --- | --- | --- |
| VR-01 | Screenshot at 1672×941 captured | PASS |
| VR-02 | Screenshot at 390×844 captured | PASS |
| VR-03 | Screenshot at 1440×1000 captured | PASS |
| VR-04 | Profile menu screenshot | PASS |
| VR-05 | Side-by-side reference/implementation comparison | PASS — `reference-vs-implementation.png` |
| VR-06 | Playwright snapshot regression baseline | PASS — host snapshot passes; skipped in container E2E (host-specific) |
| VR-07 | No unapproved visual deviations | Advisories listed below |

Evidence: `docs/evidence/ui-baseline-v1/`.

---

## 7. Approved/acknowledged deviations

| Deviation | Reason | Approval status |
| --- | --- | --- |
| Synthetic preview data instead of live API data | Backend modules not implemented | Required for visual evidence; clearly labelled |
| Preview badge and footer disclosure | Prevent misrepresentation | Required |
| Logout/quick actions show unavailable notice | Authentication/business modules absent | Honest preview behavior |
| Exact text/data differs from illustrative mock-up | Synthetic/demo data, no operational records | Allowed by directive |
| Table scrolls horizontally on mobile | Preserve data columns | Responsive adaptation |
| Fonts render with Poppins fallback if Google font unavailable | Runtime resilience | Fallback documented |
| Teal text and white-on-teal active nav measure 3.94:1 (AA normal needs 4.5:1) | Approved mock-up palette | **Owner review required**; no silent visual change |

Any further deviation requires project-owner approval and an update to the UI baseline
change log.

---

## 8. Overall UI acceptance

**UI baseline visual acceptance: PASS for the implemented preview surface.**
**Operational/role/branch acceptance: NOT APPLICABLE until Stage 2B+ backend features
exist.** This does not establish production readiness.
