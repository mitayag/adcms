# Stage 2B — Formal Closure Report

**Project:** ADCMS
**Stage:** 2B — Authentication, Authorization, RBAC and Audit Foundation
**Closure date:** 2026-11-30
**Repository:** https://github.com/mitayag/adcms
**Branch:** `main`
**Previous accepted baseline:** `98f0fdfab05c1c6d6f8be60e8dcea6df6a3b976a` / `stage-2a-v1.0.0`
**Final acceptance classification:** **STAGE 2B FORMALLY CLOSED WITH ADVISORIES**
**Formal project-owner approval:** Recorded by this closure authorization
**Production deployment:** **None**
**Milestone tag:** `stage-2b-v1.0.0` (created after the final closure commit)

---

## 1. Final classification

Stage 2B is formally closed as **STAGE 2B FORMALLY CLOSED WITH ADVISORIES**. The
independent acceptance recommendation and the project-owner closure authorization are
recorded. No Critical or High finding remains open.

The implementation provides password authentication, privileged MFA, hashed server-side
sessions, re-authentication, permission and branch enforcement, append-only audit,
administration APIs and the authorized login/account/admin screens. All requirements in
the authorized Stage 2B scope are either accepted in this stage or explicitly partial
because their remaining evidence belongs to later stages.

No production deployment, repository visibility change, Stage 2C work, Stage 2P
implementation or business module was performed.

## 2. Requirement disposition

| Requirement | Final disposition | Evidence / limitation |
| --- | --- | --- |
| NFR-002 RBAC | **ACCEPTED** | 87 permissions, 5 roles, deny-by-default guards, 42/42 security suite |
| NFR-003 branch restrictions | **ACCEPTED** | Session-derived branch scope, cross-branch and IDOR tests |
| NFR-004 password hashing | **ACCEPTED** | Argon2id 64 MiB / 3 / 1; hashes verified; no plaintext |
| NFR-005 privileged MFA | **ACCEPTED** | Encrypted TOTP, hashed single-use recovery codes, replay/rate tests |
| NFR-006 session expiration | **ACCEPTED** | Opaque hashed tokens, idle/absolute expiry, rotation, revocation |
| FR-008 branch access restrictions | **ACCEPTED** | Direct API and object-level denial tests |
| NFR-007 patient audit | **PARTIAL — later stage** | Append-only audit and patient-access interface; patient APIs are Stage 3B |
| NFR-008 financial audit | **PARTIAL — later stage** | Financial-audit interface; financial actions are Stage 5C |
| NFR-011 OWASP controls | **PARTIAL — later stage** | CSRF, rate limiting, validation, IDOR, safe errors; full review Stage 9 |
| FR-016 audit trail | **PARTIAL — later stage** | Audit service/read API; patient access events are Stage 3B |
| NFR-015 privacy foundation | **PARTIAL — Stage 2P** | Minimized/no-PHI audit; retention, notices, DSR and PIA remain Stage 2P |

Partial requirements are not represented as complete. Stage 3B/5C/9 and the proposed
Stage 2P must add their remaining behavior and evidence.

## 3. Final schema and migration inventory

| Metric | Actual |
| --- | --- |
| Application tables | **41** (plus `_prisma_migrations`) |
| Prisma models | **41** |
| Enums | **11** |
| Migrations | **7** |
| Foreign keys | **88** |
| Check constraints | **43** |
| Primary keys | **42** including metadata |
| Indexes | **153** |
| Exclusion constraints | **1** (appointment dentist/time GiST) |
| Permission keys | **87** |
| Roles | **5** |

Stage 2B migrations:

- `20261129000600_stage2b_identity_audit` — session token hashes, MFA verification state,
  password-change timestamp and hashed recovery codes.
- `20261129000700_stage2b_reauth` — per-session re-authentication timestamp.

Stage 2A constraints, append-only privileges, branch/financial guards and the GiST
exclusion constraint remain intact. The local database is up to date; drift, fresh
migration, repeat deploy, rollback/restore and privilege tests pass in the 84-test suite.

Evidence: `docs/evidence/stage-2b-closure/schema-inventory.txt`,
`migration-status.txt`, `database-tests.txt`.

## 4. Final local validation

Executed under pinned **Node.js 24.22.3** and pnpm **11.24.0** unless container-only.

| Check | Result |
| --- | --- |
| Documentation validation | **PASS — 99/99 artifacts**, 114 requirements, 0 broken links |
| Secret scan (local script) | **PASS — 0 findings** |
| Format check | PASS |
| Lint | PASS |
| Type check | PASS |
| Unit/API tests | **PASS — 44** |
| Integration tests | **PASS — 2** |
| Stage 2B API security suite | **PASS — 42/42** |
| Database integration/security suite | **PASS — 84/84** |
| Host Playwright + visual regression | **PASS — 12/12** |
| Authenticated external Playwright | **PASS — 11**, 1 host-specific visual test skipped by design |
| Production build | PASS — web, API, worker, packages |
| Prisma validate/generate | PASS (7.10.1) |
| Migration status / drift | PASS — 7 migrations; no difference |
| Dependency audit at high threshold | PASS — 0 high/critical; 2 moderate dev-only |
| Production dependency audit | PASS — no known vulnerabilities |
| Container scans | PASS — 0 Critical/High for web, API, worker and migrate |
| Container health | PASS — 6/6 healthy |
| API readiness | PASS — database and Redis up |
| UI reference checksum | PASS |

Evidence: `docs/evidence/stage-2b-closure/verify.log`, `database-tests.txt`,
`security-tests.txt`, `e2e-host.txt`, `e2e-external.txt`,
`dependency-audit-high.txt`, `dependency-audit-production.txt`,
`container-scan-summary.txt`, `container-health.txt`, `runtime-http.txt`,
`ui-checksum.txt`.

### 4.1 CI-blocking defect found and fixed

The first implementation push (`3fc35ac`) failed the GitHub Quality job because a clean
CI install had no generated Prisma client before `pnpm typecheck`/`build`. Commit
`09ee231` adds a deterministic `prebuild` Prisma generation step with a placeholder
datasource for generation only; runtime still requires `DATABASE_URL`. Local verification
and the final CI run pass. This is recorded as closure defect C-01, resolved.

## 5. GitHub CI and Security results

| Workflow | SHA | Result | URL |
| --- | --- | --- | --- |
| CI (quality, tests, build, Docker) | `09ee231` | **success** | https://github.com/mitayag/adcms/actions/runs/46348484883 |
| Security (secrets, audit, scans/SBOM) | `09ee231` | **success** | https://github.com/mitayag/adcms/actions/runs/46348484917 |

The earlier CI run at `3fc35ac` failed only on the missing generated Prisma client and was
superseded by the fix. The final docs-only closure commit is checked by the same workflows
after push; closure evidence records those results.

## 6. Findings and advisory disposition

| ID | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| A-01 | High | MFA enrollment and administrative role/MFA/branch actions lacked password re-authentication | **RESOLVED** — `reauth_at`, endpoint/guards and UI password confirmation |
| A-02 | High | MFA verification lacked rate limiting and did not rotate the session token | **RESOLVED** — Redis limit, replay guard, token rotation; pre-MFA token rejected |
| A-03 | Medium | Concurrent first-use Redis connection could return 503 | **RESOLVED** — single-flight connection initialization |
| A-04 | Medium | Audit creation is best-effort outside the associated business transaction | **ACCEPTED ADVISORY** — transactional outbox recommended |
| A-05 | Low | Local HTTP uses `Secure=false` | **ACCEPTED ADVISORY** — production must use TLS and set `AUTH_COOKIE_SECURE=true` |
| A-06 | Advisory | No periodic expired-session cleanup job | **ACCEPTED ADVISORY** — expired sessions are rejected but remain stored |
| A-07 | Advisory | Password reset/self-service MFA recovery is deferred | **ACCEPTED ADVISORY** — admin-controlled MFA reset exists |
| A-08 | Low | Re-authentication uses browser prompts | **ACCEPTED ADVISORY** — implement an accessible design-system modal |
| A-09 | Advisory | Full permission-aware navigation/branch selector is Stage 2C | **ACCEPTED ADVISORY** — API authorization is enforced now |
| A-10 | Advisory | Encryption-key rotation/secret-manager integration is not implemented | **ACCEPTED ADVISORY** — production key management required |
| C-01 | High (CI) | Clean CI build lacked generated Prisma client | **RESOLVED** — deterministic prebuild generation; final CI/Security green |
| — | Policy | Owner sign-off on session/password/MFA defaults | **OPEN — owner policy approval required** |

No unresolved Critical or High product-security finding remains. The open items are
advisories, later-stage scope, production configuration or policy approvals.

## 7. Security policy defaults

| Policy | Default |
| --- | --- |
| Session idle / absolute | 15 minutes / 8 hours |
| Failed login / lockout | 5 attempts / 15 minutes |
| Password length | 15–128 characters |
| Argon2id | 64 MiB, 3 iterations, parallelism 1 |
| Privileged MFA roles | `SUPER_ADMIN`, `CLINIC_OWNER`, `BRANCH_ADMIN` |
| Recovery codes | 10 single-use, Argon2id hashed |
| Session cookie | `adcms_session`; HttpOnly, SameSite=Lax, Secure configurable |
| Re-auth window | 5 minutes |
| Login rate limit | 10 per 60 seconds |
| MFA rate limit | 5 per 300 seconds |
| Password expiry / remember-me | None |

The owner must formally approve these policy defaults. Production must set
`AUTH_COOKIE_SECURE=true`, terminate TLS and use a managed `AUTH_ENCRYPTION_KEY`.

## 8. Local administrator

The local synthetic administrator is `local-admin@example.invalid`, branch `SYN-ANG`,
role `SUPER_ADMIN`, with MFA disabled only so first login redirects to `/account/mfa`.
The password is not in this report or the repository; it is stored only in ignored
`secrets/local-admin.env` (mode 600). The bootstrap is idempotent and does not reset an
existing password or MFA state. No real or production credential is present.

## 9. Approved UI baseline

- Reference image SHA-256:
  `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6`
- Reference image and tokens are unchanged.
- Dashboard visual regression passes; the only dashboard behavior change is the
  authorized authenticated account link and functional logout.
- New screens use the approved navy/teal/light palette and Poppins/component patterns.
- Dashboard synthetic-preview labelling remains; real data and full Stage 2C navigation
  are not implemented.
- Screenshots are sanitized and contain synthetic accounts only; no passwords, tokens,
  QR secrets, recovery codes or real patient data.

## 10. Local runtime

All six `adcms-local-*` services are running and healthy. `/login` and
`/api/v1/health/ready` return 200; unauthenticated `/dashboard`, `/account` and
`/admin/*` redirect to login; `/403` is safe; `/api/v1` returns an API 404 without a
web-fallback redirect; `/api/v1/docs` is available.

## 11. Repository and milestone

Implementation commits:

| Commit | Purpose |
| --- | --- |
| `b821140` | `feat(auth): implement Stage 2B identity RBAC MFA and audit` |
| `3fc35ac` | `docs(auth): record Stage 2B acceptance evidence and privacy plan` |
| `09ee231` | `fix(ci): generate Prisma client before package builds` |
| Final closure commit | Docs/evidence/status synchronization; current `main` tip |

Final remote state after the closure commit: branch `main`, synchronized with
`origin/main`; annotated tag `stage-2b-v1.0.0` created and pushed at the final closure
commit. No force push, history rewrite, repository visibility change or unrelated work
override was performed.

## 12. Stage 2P privacy planning

`docs/plans/STAGE-2P-PRIVACY-FOUNDATION-PLAN.md` is prepared as a **proposed** privacy
foundation plan. It covers official DPA/NPC sources, data inventory/classification,
notices/consent, DSRs, retention/legal holds/disposal, exports/disclosures, HMO sharing,
breach management, PIA/vendor/training governance, permissions, data model, tests and
production gates.

The plan is not authorization and does not claim legal compliance. Stage 2P
implementation requires owner approval, DPO/legal review and the plan's gates. Stage 2C
also remains unauthorized.

## 13. Working tree and stop condition

After the final closure commit and tag push, the intended state is:

- branch `main` synchronized with `origin/main`;
- no uncommitted Stage 2B implementation, acceptance, closure or plan files;
- local ignored secrets remain untracked;
- no production data, dumps or generated build artifacts tracked;
- local services remain available for owner inspection.

**Stop at Stage 2B.** Do not start Stage 2C, implement Stage 2P, deploy to production,
publish images or change repository visibility without fresh explicit owner
authorization.
