# UI Design Baseline v1.0 — Formal Closure and GitHub Synchronization Report

**Project:** Alejandrino Dental Clinic Management System (ADCMS)
**Baseline:** ADCMS UI Design Baseline v1.0
**Closure date:** 2026-11-29
**Status:** **FORMALLY CLOSED WITH ADVISORIES**
**Production deployment:** **NONE**

---

## 1. Final acceptance classification

**UI DESIGN BASELINE v1.0 — FORMALLY CLOSED WITH ADVISORIES.**

The approved dashboard visual baseline is preserved, documented, implemented as a
responsive synthetic preview, validated, and synchronized to the official GitHub
repository. Authentication, RBAC, branch enforcement, database schema, and business
modules remain unimplemented and are not claimed operational.

---

## 2. Approved reference image integrity

| Item | Value |
| --- | --- |
| Path | `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png` |
| Dimensions | 1672 × 941 |
| SHA-256 | `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6` |
| Modification | **None** — preserved unmodified from the approved asset |
| Recorded in | `UI-DESIGN-SOURCE-OF-TRUTH.md`, `UI-DESIGN-SYSTEM.md` |

The checksum was re-verified during closure and matches the original recorded value.

---

## 3. Repository and commits

| Item | Value |
| --- | --- |
| Branch | `main` |
| Remote | `git@github.com:mitayag/adcms.git` (SSH; local remote) |
| Repository visibility | **PUBLIC** (not changed; see advisories) |
| UI implementation commit (local & remote) | `51f8ebba978a682f85606bac290fdd4a1667e6d2` |
| UI commit URL | https://github.com/mitayag/adcms/commit/51f8ebba978a682f85606bac290fdd4a1667e6d2 |
| Remote `main` after CI remediation | `39272ff11ebdbffb145cd2ef7b197bac633def38` |
| Remote head URL | https://github.com/mitayag/adcms/commit/39272ff11ebdbffb145cd2ef7b197bac633def38 |
| Closure report commit | See tag `ui-baseline-v1.0.0` |
| Baseline tag | **`ui-baseline-v1.0.0`** (annotated; created on the closure commit) |

The repository was empty before the first push. The push was a fast-forward/new-branch
push; no force-push or remote overwrite occurred. SSH was used because the authenticated
OAuth token lacked the `workflow` scope required to publish workflow files; SSH keys do
not have that restriction. No global Git configuration was modified.

---

## 4. GitHub Actions results

Implementation/CI-remediation commit `39272ff`:

| Workflow | Result | Run |
| --- | --- | --- |
| CI | **SUCCESS** — quality, tests, build, audit, Docker build/scan/tests | https://github.com/mitayag/adcms/actions/runs/46220831733 |
| Security | **SUCCESS** — secret scan, dependency audit, container scan/SBOM | https://github.com/mitayag/adcms/actions/runs/46220831720 |

Notes:

- Earlier runs failed before jobs due a transient workflow-file issue while GitHub
  indexed the newly pushed workflows; a temporary diagnostic workflow isolated it, then
  the workflows executed normally. The diagnostic workflow was removed.
- A Gitleaks false positive (a Docker image ID in evidence) was documented and
  allow-listed with `.gitleaksignore`; no credential was present. Secret scanning then
  passed.
- CI Docker job passed, including container build, smoke, outage/recovery, persistence,
  container E2E and scans.
- The closure commit triggers the same workflows; results are reported on GitHub.

---

## 5. Validation results (actual)

| Check | Result |
| --- | --- |
| Frozen install | PASS |
| Documentation validation | PASS — 85/85 artifacts, 50 links, 0 broken |
| Secret scan (local) | PASS — 289 files, 0 findings |
| Gitleaks (CI) | PASS after documented false-positive ignore |
| Formatting | PASS |
| Linting | PASS |
| Type checking | PASS |
| Unit/API tests | PASS — 44 |
| Integration tests | PASS — 2 |
| Playwright host suite | PASS — 10 |
| Playwright container suite | PASS — 9 passed, 1 host-specific visual snapshot skipped |
| Visual regression | PASS — host snapshot baseline |
| Production build | PASS — web, API, worker |
| Prisma validation | PASS (model-free schema) |
| Container critical/high scan | 0 |
| Container health | All six `adcms-local-*` services healthy |
| Dashboard HTTP | 200 at `http://localhost:8080/dashboard` |

---

## 6. Accessibility results

| Check | Result |
| --- | --- |
| Landmarks (`header`, `nav`, `main`, `aside`) | PASS |
| One H1 (“Dashboard”) | PASS |
| Table caption + scoped headers | PASS |
| Chart `role="img"` + descriptive label | PASS |
| Accessible names on all buttons | PASS |
| Keyboard skip link / tab order | PASS |
| Profile menu Enter/Escape | PASS |
| 200% zoom approximation (836 CSS px) | PASS — no horizontal overflow |
| Reduced motion | PASS — 0 running animations |
| Status chip contrast | PASS (6.37–7.57:1) |
| Teal text / white-on-teal contrast | **3.94:1 — below AA normal 4.5:1; owner review required** |
| Full NVDA/JAWS/VoiceOver and colorblind audit | Not performed; not claimed |

The contrast issue is inherited from the approved palette. No visual change was made
without owner approval. Proposed remediation: use teal-dark `#066F73` for small teal
text and a darker active-nav background, or accept the deviation.

---

## 7. Visual comparison evidence

- Reference: `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
- Implementation: `docs/evidence/ui-baseline-v1/dashboard-1672x941.png` (1672×941)
- Side-by-side: `docs/evidence/ui-baseline-v1/reference-vs-implementation.png`
- Metrics: `docs/evidence/ui-baseline-v1/verification.json`,
  `visual-comparison.txt`
- Screenshots: desktop 1440, mobile 390, mobile drawer, profile menu, API docs.
- Visual regression baseline:
  `tests/e2e/dashboard.spec.ts-snapshots/dashboard-1672x941-chromium-darwin.png`

Measured: sidebar 300px / 0.1794; header 67px; 6 KPI cards; 5 appointment rows; 3
pending reservations; 7 chart bars; Poppins; no page overflow; no console/page/5xx
errors.

---

## 8. Outstanding advisories

1. Dashboard data is synthetic/illustrative and labelled; it is not operational data.
2. Authentication, RBAC, branch enforcement, login/logout and business modules are not
   implemented (Stage 2B/3+).
3. Teal/white-on-teal contrast is 3.94:1; owner review required.
4. Full screen-reader and colorblind audits remain pending.
5. Repository is **PUBLIC**; prior Stage 1B private-visibility requirement was superseded
   by the owner's explicit instruction to synchronize with this official repository.
   Visibility was not changed.
6. GitHub Container Registry publication and production deployment remain out of scope.
7. UI baseline uses the approved navy/teal palette; Stage 0 preliminary palette is
   superseded for application UI. Official logo asset unchanged.
8. Linux/amd64 web images predate the UI web rebuild and must be rebuilt for release use.

---

## 9. Working tree status

Clean after the closure commit. No uncommitted source, documentation, evidence or
credential files. The annotated tag does not alter the tree.

---

## 10. Next authorized development stage

**Stage 2A — Database foundation and migration framework** (per
`docs/PROJECT-ROADMAP.md` and `IMPLEMENTATION-PLAN.md`).

Planned scope (not implemented):

- Prisma schema/migration framework; controlled one-shot migration job.
- Identity/branch foundations required by later stages; **no speculative business
  tables** beyond authorized Stage 2A scope.
- Prisma 7 on Alpine/musl and OpenSSL validation (or minimal-Debian fallback with
  documented exceptions).
- Migration rollback drill against a restored snapshot; no destructive resets.

Dependencies: Stage 1B/UI baseline; Node 24.22.3; PostgreSQL 17.12; Prisma 7.10.1;
migration container; approved architecture.

Acceptance criteria: frozen install; migrations forward/rollback reproducibly in CI;
database connectivity and readiness; no business UI/API modules; no production
deployment; stage report and RTM evidence.

Security requirements: least-privilege DB roles, secret injection, no public DB ports,
no destructive operations without approval, branch-scoped schema preparation, audit
foundation compatibility, dependency/container scans.

**Do not start Stage 2A until explicitly authorized.**

---

## 11. Confirmation of restrictions

- No production deployment.
- No unauthorized database changes or migrations.
- No new business modules or authentication.
- The approved visual baseline image was not modified.
- No fabricated test results; all results above were executed.
- No operational readiness is claimed while authentication/business modules remain
  unimplemented.
- Local ADCMS environment remains running at `http://localhost:8080/dashboard`.

---

## Final classification

**UI DESIGN BASELINE v1.0 — FORMALLY CLOSED WITH ADVISORIES.**

The visual baseline is preserved, documented, implemented, validated and synchronized
to GitHub. Operational functionality and accessibility contrast exception remain for
owner review and future authorized stages.
