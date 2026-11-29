# ADCMS UI Design Source of Truth

**Baseline:** ADCMS UI Design Baseline v1.0
**Status:** Approved by the project owner (2026-11-29)
**Applies to:** All current and future ADCMS frontend work

---

## 1. Approved reference

| Field | Value |
| --- | --- |
| Baseline ID | `ADCMS-UI-BASELINE-v1.0` |
| Approval | Project owner, 2026-11-29 |
| Reference image | [`docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`](approved/ADCMS-DASHBOARD-APPROVED.png) |
| Dimensions | 1672 × 941 px |
| SHA-256 | `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6` |
| Implementation route | `/dashboard` |
| Preview URL | `http://localhost:8080/dashboard` (local Docker runtime) |

The approved image is the authoritative **visual** source of truth. It must be preserved
unmodified. Do not regenerate, recolor, crop, or replace it.

---

## 2. Authority and precedence

When documents disagree, use this order:

1. **Approved business requirements** (`SRS.md`, `BUSINESS-RULES.md`, RTM) — functional
   authority.
2. **Approved UI Design Baseline v1.0 image** — visual authority for layout, color,
   typography, spacing, component appearance and dashboard composition.
3. **UI design-system documents** (`UI-DESIGN-SYSTEM.md`,
   `UI-COMPONENT-STANDARDS.md`, `UI-ACCEPTANCE-CRITERIA.md`) — implementation guidance
   derived from the image.
4. **Preliminary Stage 0 wireframes** (`WORKFLOW-WIREFRAMES.md`) — historical functional
   intent only; **not** visual authority.

If the approved image appears to conflict with a business requirement, the requirement
wins and the conflict must be surfaced for owner approval. Do not silently change
requirements to match illustrative content.

---

## 3. What the baseline approves

- Dark navy sidebar (`#0E2336`) with the approved navigation arrangement.
- Teal primary accent (`#078F8F`) and teal chart bars (`#329E98`).
- Light gray/white workspace (`#FAFBFD`, `#F0F5F9`, white surfaces).
- Fixed 300px sidebar at the reference viewport (18% ratio).
- 66px header with branch selector, notification indicator, user identity, role and
  profile dropdown containing Logout.
- Six KPI cards in one row at the reference width.
- Today's-appointment table, quick actions, pending-reservation list and weekly chart.
- Typography (Poppins), spacing, icon style, borders, radii and card shadows.
- Responsive and accessible adaptations defined in `UI-ACCEPTANCE-CRITERIA.md`.

## 4. What the baseline does **not** approve

- Authentication, RBAC, branch authorization, database schema or business logic.
- Operational patient/financial data or fabricated backend results.
- New business modules or features not already authorized.
- Changes to the approved palette, navigation order or component structure without owner
  approval.

The dashboard currently runs as a **UI design-baseline preview** with synthetic
illustrative data. It is explicitly not operational clinic data.

---

## 5. Change control

1. Any visual deviation from the approved image requires project-owner approval and an
   entry in the UI baseline change log.
2. Requirement-driven deviations must reference the requirement ID(s) and be documented
   in `UI-REQUIREMENTS-TRACEABILITY.md`.
3. Token or component changes must update `UI-DESIGN-SYSTEM.md`,
   `UI-COMPONENT-STANDARDS.md`, `UI-ACCEPTANCE-CRITERIA.md`, tests and visual evidence.
4. Do not replace the approved design with a generic template, alternate palette or
   redesigned dashboard.
5. Preserve the approved asset checksum; verify it in UI acceptance.

## 6. Related documents

- [`UI-DESIGN-SYSTEM.md`](UI-DESIGN-SYSTEM.md)
- [`UI-COMPONENT-STANDARDS.md`](UI-COMPONENT-STANDARDS.md)
- [`UI-ACCEPTANCE-CRITERIA.md`](UI-ACCEPTANCE-CRITERIA.md)
- [`UI-REQUIREMENTS-TRACEABILITY.md`](UI-REQUIREMENTS-TRACEABILITY.md)
- [`../../reports/UI-DESIGN-BASELINE-V1-REPORT.md`](../reports/UI-DESIGN-BASELINE-V1-REPORT.md)
