# Project Status

**Project:** ADCMS
**As of:** 2026-11-28
**Current stage:** **Stage 0 — COMPLETE** (awaiting owner authorization for Stage 1A)
**Release target:** 1.0.0
**Requirements baseline:** 0.3

---

## 1. Snapshot

| Dimension | Status |
| --- | --- |
| Documentation baseline | ✅ Complete |
| Requirements (81 FR + 33 NFR) | ✅ Defined and traced |
| Traceability matrix | ✅ 114/114 mapped to tests |
| Architecture / DB / API design | ✅ Complete |
| Security (threat model, RBAC, privacy) | ✅ Complete |
| UI/UX & branding | ✅ Complete |
| Testing strategy & inventory | ✅ Planned (121 cases) |
| Deployment / CI-CD / DR design | ✅ Complete |
| Application code | ⛔ Not started (by design) |
| Database migrations | ⛔ Not created (by design) |
| Containers / images | ⛔ Not built (by design) |
| Remote repository / deployment | ⛔ Not performed (by design) |

---

## 2. Completed in Stage 0

- Repository skeleton and documentation-first structure.
- 114 requirements with stable IDs and full traceability.
- Requirements source classification (OWNER/DERIVED/PROPOSED) and scope.
- Business rules including appointment lifecycle and financial invariants.
- Architecture (modular monolith), database design (40 tables), API and integration
  design, 8 ADRs.
- UI/UX specification, branding, navigation, screen inventory and 17 wireframes.
- Security requirements, threat model, RBAC matrix, data privacy/classification and
  incident response.
- Development standards, implementation plan, stage acceptance criteria, DoD.
- Testing strategy, test case inventory (121 planned), acceptance and security plans.
- Docker, deployment, CI/CD, backup/restore, DR and environment configuration designs.
- Open questions/assumptions register and risk register.
- Stage 0 completion report.

---

## 3. Not started (intentional)

- Any application code, packages, manifests or dependencies.
- Any Prisma schema or migration.
- Any container build or infrastructure provisioning.
- Any GitHub remote, workflow execution, image publication or deployment.
- Any test execution (no code exists to test).

---

## 4. Known advisories

1. Business policy values (fees, hold durations, refunds, retention, RTO/RPO) remain
   **unresolved** and are configurable; see `requirements/OPEN-QUESTIONS.md`.
2. Proposed requirements FR-036 and FR-076–FR-080 are **not approved** for 1.0.
3. Legal/privacy compliance (RA 10173) requires review; architecture is not proof.
4. Exact dependency versions are deferred to Stage 1A.
5. Initial VM sizing is an assumption, not verified capacity.
6. Stage sequence note: services/pricing (5A) must be available before scheduling (4A)
   can assign eligible dentists/prices; the practical build order may interleave 5A
   before 4A as noted in the roadmap.

---

## 5. Next steps

1. Owner reviews Stage 0 report and advisories.
2. Owner authorizes Stage 1A (workspace, toolchain, standards).
3. Stage 1A begins only after authorization; then 1B, etc.

---

## 6. Documentation health

| Check | Status |
| --- | --- |
| All required Stage 0 files present | ✅ |
| Requirement counts (81/33) | ✅ |
| Unique IDs | ✅ |
| RTM coverage | ✅ 114/114 |
| Roadmap coverage/deferrals | ✅ |
| No secrets or real patient data | ✅ |
| Branding asset preserved | ✅ |

See `reports/STAGE-0-COMPLETION-REPORT.md` for validation evidence.

---

## 7. Change control

Status is updated at each stage boundary. Requirements, scope and architecture changes
follow `requirements/REQUIREMENTS-CHANGE-LOG.md`, `AGENTS.md`, and ADR supersession.
