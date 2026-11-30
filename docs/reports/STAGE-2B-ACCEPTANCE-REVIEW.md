# Stage 2B — Independent Acceptance Review

**Project:** ADCMS
**Review date:** 2026-11-30
**Reviewer:** Independent acceptance review (OpenCode)
**Repository:** https://github.com/mitayag/adcms
**Branch:** `main`
**Baseline:** `98f0fdfab05c1c6d6f8be60e8dcea6df6a3b976a` / `stage-2a-v1.0.0`
**Working tree:** Stage 2B implementation, uncommitted
**Final classification:** **STAGE 2B ACCEPTED WITH ADVISORIES**
**Formal owner closure:** Completed 2026-11-30; see `STAGE-2B-FORMAL-CLOSURE-REPORT.md`

> **Closure addendum:** This independent review is retained as the acceptance-time
> record. Statements below about the working tree being uncommitted describe the state
> when the review was performed; the implementation was subsequently committed,
> pushed, verified by CI/Security and tagged `stage-2b-v1.0.0`.

---

## 1. Executive summary

The Stage 2B implementation was independently exercised against the running API,
PostgreSQL, Redis and browser application. It provides real password authentication,
mandatory MFA for privileged roles, server-managed sessions, permission/branch
authorization, administration APIs and append-only audit behavior.

The review found two High-severity gaps in the initial implementation: sensitive MFA
enrollment and administrative role/branch/MFA operations did not require password
re-authentication, and MFA verification had no rate limit or session-token rotation.
Both were remediated and retested. A Redis connection race that could return 503 under
concurrent first-use login was also fixed.

Final results: **42/42** Stage 2B security checks, **84/84** database regression checks,
**44** unit/API tests, **2** integration tests, **12** host Playwright tests (including
visual regression), **11** authenticated external Playwright tests with one documented
visual-baseline skip, **97** documentation artifacts, four images with **0 Critical/High**
findings, and all six local services healthy. No unresolved Critical or High finding
remains.

**Recommendation: GO for formal Stage 2B closure with advisories**, subject to owner
approval. Stage 2C is not authorized or started.

## 2. Requirements compliance matrix

| Requirement | Independent result | Evidence / limitation |
| --- | --- | --- |
| NFR-002 RBAC | **PASS** | 87 permissions, 5 roles, deny-by-default guards; 42/42 security suite |
| NFR-003 branch restrictions | **PASS** | Session-derived branch scope, cross-branch and IDOR tests |
| NFR-004 password hashing | **PASS** | Argon2id 64 MiB / 3 iterations / parallelism 1; hashes verified in DB |
| NFR-005 privileged MFA | **PASS** | TOTP, encrypted secret, hashed single-use recovery codes, replay/rate tests |
| NFR-006 sessions | **PASS** | Opaque hashed tokens, idle/absolute expiry, rotation, revocation, replay rejection |
| NFR-007 patient audit | **PARTIAL** | Append-only audit and patient-access interface; patient APIs Stage 3B |
| NFR-008 financial audit | **PARTIAL** | Financial-audit interface; financial actions Stage 5C |
| NFR-011 OWASP controls | **PARTIAL** | CSRF, rate limiting, validation, IDOR, safe errors; full OWASP review Stage 9 |
| FR-008 branch restrictions | **PASS** | Direct API branch/IDOR tests |
| FR-016 audit trail | **PARTIAL** | Audit service/read API; patient access events Stage 3B |
| NFR-015 privacy foundation | **PARTIAL** | Audit minimization/no PHI; retention policy pending |

## 3. Implemented API and frontend inventory

**Authentication:** `POST /auth/login`, `POST /auth/mfa/verify`, `POST /auth/mfa/enroll`,
`POST /auth/mfa/confirm`, `POST /auth/reauthenticate`, `POST /auth/logout`,
`GET /auth/me`, `POST /auth/password/change`.

**Administration:** `GET/POST /users`, `PATCH /users/{id}`,
`POST /users/{id}/roles`, `POST /users/{id}/branches`,
`POST /users/{id}/mfa/reset`, `GET /roles`, `GET /roles/permissions`,
`PATCH /roles/{id}`, `GET /branches`, `GET /audit-logs`.

**Frontend:** `/login`, `/login/mfa`, `/account`, `/account/mfa`, `/admin/users`,
`/admin/roles`, `/admin/audit`, `/403`, and the protected `/dashboard`. The dashboard
remains the approved synthetic preview.

## 4. Authentication and session assessment

- Argon2id hashing and configured parameters were verified; stored hashes are not
  plaintext and verification works.
- Login uses generic `INVALID_CREDENTIALS`; invalid users, inactive users and bad
  passwords do not reveal existence.
- Session tokens are 32 random bytes; only SHA-256 hashes are stored. The raw cookie is
  not present in `sessions`.
- Login always creates a new server-side session, preventing session fixation.
- MFA completion rotates the session token; the pre-MFA token is rejected.
- 15-minute idle and 8-hour absolute expiry were enforced; expired sessions return 401.
- Logout deletes the server session; replay of the cookie fails.
- Password change verifies the current password, revokes all sessions, and rejects the
  old password and old session.
- Login lockout (5 failures/15 minutes) and Redis rate limiting (429) pass.
- CSRF double-submit enforcement rejects state-changing requests without the token.
- Cookies are `HttpOnly`, `SameSite=Lax`; `Secure` is configurable. Local HTTP uses
  false; production must set `AUTH_COOKIE_SECURE=true` with TLS.
- Proxy trust is enabled for the single Docker proxy; direct client-controlled branch or
  role values are not trusted.
- Deactivating a user invalidates both new logins and existing sessions.

## 5. MFA assessment

- SUPER_ADMIN, CLINIC_OWNER and BRANCH_ADMIN are treated as privileged and require MFA.
- A first-login privileged account receives a pending session only. Direct user
  administration returns `MFA_REQUIRED` until TOTP is confirmed.
- MFA enrollment requires password re-authentication; the UI prompts for the password.
- TOTP confirmation, QR/manual provisioning, encrypted secret storage and recovery-code
  generation were exercised.
- TOTP replay is rejected by a monotonic last-used step.
- Recovery codes are Argon2id hashed and atomically consumed; reuse is rejected.
- MFA verification is rate-limited (5 attempts/300 seconds by default) and returns 429.
- MFA reset requires permission, re-authentication, and revokes target sessions.
- No enrollment secret, QR payload or recovery code is present in acceptance evidence.
- A pending session cannot reach privileged endpoints directly; no first-login MFA bypass
  was found after remediation.

## 6. RBAC and branch authorization assessment

- 87 approved permissions and five roles are seeded; multi-role test returned the union.
- Deny-by-default behavior, direct API denial, branch-scoped user listing, IDOR denial,
  role-assignment denial and branch-assignment restrictions pass.
- Super Administrator role editing is protected; removal of the last Super Administrator
  is blocked.
- Role, branch and MFA changes revoke affected sessions; role permission changes revoke
  sessions for users holding the role.
- Re-authentication is required for user creation/update, role changes, branch changes,
  MFA reset and role permission changes.
- Admin API responses do not expose passwords, session tokens or MFA secrets.
- Unauthorized users receive safe 401/403 responses without target data.

## 7. Audit integrity assessment

- Authentication, MFA, password, authorization-denial, user, role and branch actions are
  recorded; audit queries are permission- and branch-scoped.
- Audit summaries are sanitized for passwords, tokens, secrets, MFA and recovery codes.
- Stage 2A append-only database privileges prevent runtime UPDATE/DELETE on audit rows.
- Normal-path audit creation was verified. Audit writes are best-effort outside the
  business transaction; a transactional outbox is an advisory hardening item, not a
  demonstrated bypass.

## 8. Administrator bootstrap assessment

- No password is hard-coded, committed, or printed by the bootstrap.
- The generated local password is stored only in ignored `secrets/local-admin.env`
  (mode 600); the runtime env is ignored.
- Bootstrap uses Argon2id, creates a Super Administrator and primary branch assignment,
  and is idempotent.
- Re-running bootstrap against the existing administrator changed no credentials or MFA
  state.
- The local administrator starts with MFA disabled so first login redirects to
  `/account/mfa`; privileged access remains blocked until enrollment completes.
- No real or production administrator credentials are included in the repository.

## 9. Database migration verification

- Seven version-controlled migrations are applied; the local database is up to date.
- Fresh initialization, repeated deployment, schema drift, backup/restore, migration-role
  DDL and runtime-role restrictions pass in the 84-test regression suite.
- Stage 2B adds session token hash/MFA/re-auth state and hashed recovery codes.
- Stage 2A constraints, triggers, branch/financial integrity and append-only protections
  remain intact.
- API and worker use intended restricted identities; the API connects as `adcms_app`.

## 10. Independent test results

| Check | Result |
| --- | --- |
| Frozen install | PASS |
| Documentation validation | PASS — 98/98 artifacts |
| Format/lint/typecheck | PASS |
| Prisma validate/generate | PASS |
| Migration status | PASS — 7 migrations, up to date |
| Database regression/security | **PASS — 84/84** |
| Stage 2B API security | **PASS — 42/42** |
| Unit/API | **PASS — 44** |
| Integration | **PASS — 2** |
| Host Playwright | **PASS — 12** (including visual regression) |
| Authenticated external Playwright | **PASS — 11**, 1 visual baseline skipped by design |
| Production build | PASS |
| Secret scan | PASS — 0 |
| Gitleaks | PASS — 0 leaks |
| Dependency audit | PASS at high threshold; 0 high/critical, 2 moderate dev-only |
| Production audit | PASS — no known vulnerabilities |
| Container scans | PASS — 0 critical/high for all four images |
| Container health | PASS — 6/6 healthy |

The independent direct-API security suite exercised valid/invalid login, reauthentication,
MFA enrollment/confirmation/replay/recovery, MFA rate limiting, session rotation, session
expiry/logout/replay, CSRF, rate limiting, lockout, disabled users, RBAC, multi-role union,
branch isolation, IDOR, privilege escalation, audit queries/minimization and role
administration.

## 11. Findings and remediation

| ID | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| A-01 | **High** | MFA enrollment and administrative role/MFA/branch operations lacked password re-authentication | **RESOLVED** — `sessions.reauth_at`, reauth endpoint/guards and UI password confirmation |
| A-02 | **High** | MFA verification lacked rate limiting and did not rotate the session token | **RESOLVED** — Redis MFA limit, TOTP replay guard and session-token rotation; pre-MFA token rejected |
| A-03 | Medium | Concurrent first-use Redis connection could return 503 | **RESOLVED** — single-flight Redis connection; concurrent external login passes |
| A-04 | Medium | Audit creation is best-effort outside the associated business transaction | **OPEN ADVISORY** — append-only audit works in normal operation; transactional outbox recommended |
| A-05 | Low | Local HTTP cookie has `Secure=false` | **OPEN ADVISORY** — production must enable TLS and `AUTH_COOKIE_SECURE=true` |
| A-06 | Advisory | No periodic expired-session cleanup job | **OPEN** — expired sessions are rejected but remain stored |
| A-07 | Advisory | Password reset/self-service MFA recovery is deferred | **OPEN** — admin-controlled MFA reset exists; password reset is later scope |
| A-08 | Low | Admin re-authentication uses browser prompts | **OPEN** — functional; a design-system modal is recommended |
| A-09 | Advisory | Full permission-aware navigation/branch selector is Stage 2C | **OPEN** — API authorization is enforced now |
| A-10 | Advisory | Encryption-key rotation/secret-manager integration is not implemented | **OPEN** — production key management required |
| A-11 | Info | Implementation remains uncommitted | **BY AUTHORIZATION** — no commit/push/tag |

No unresolved Critical or High finding remains.

## 12. Browser acceptance evidence

Real browser workflows were exercised for administrator login, first-login MFA
enrollment, dashboard access, account/password controls, user/role/audit administration,
authorization denial and mobile account layout. Sanitized screenshots are under
`docs/evidence/stage-2b-acceptance/screenshots/` (and the source
`docs/evidence/stage-2b/screenshots/`). They contain no passwords, MFA secrets, QR
provisioning data, recovery codes or session tokens.

## 13. Approved UI baseline verification

- Reference SHA-256:
  `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6`
- Reference image and design tokens are unchanged.
- Dashboard visual regression passes in the host Playwright suite.
- New screens use the approved navy/teal/light palette, Poppins typography and existing
  card/button/table patterns; no generic administration template or dashboard redesign.
- Dashboard synthetic-preview labelling remains.
- Full permission-aware navigation and branch selector behavior remain Stage 2C.

## 14. Security policy values and approval status

The review confirmed the implemented configurable defaults: 15-minute idle / 8-hour
absolute sessions, 5-attempt / 15-minute lockout, 15–128 character passwords, Argon2id
64 MiB / 3 / 1, privileged TOTP, 10 recovery codes, `adcms_session`, no password
expiration and no remember-me. These match the proposed authorization values.

**Owner confirmation of the policy defaults remains required as a formal policy
sign-off.** They are configurable and not hard-coded in UI. Production must set
`AUTH_COOKIE_SECURE=true`, TLS and a managed `AUTH_ENCRYPTION_KEY`.

## 15. Outstanding advisories

1. Transactional audit outbox for administrative changes.
2. Production TLS/Secure-cookie and managed key configuration.
3. Session cleanup/retention job and audit retention policy.
4. Password reset and self-service MFA recovery.
5. Accessible design-system re-authentication modal instead of browser prompts.
6. Stage 2C permission-aware navigation and branch selector.
7. Encryption-key rotation and secret-manager integration.
8. Formal owner policy sign-off.
9. Implementation remains uncommitted.

## 16. Local runtime status

All six `adcms-local-*` services are running and healthy. `/login` and
`/api/v1/health/ready` return 200; `/dashboard` redirects an unauthenticated browser to
login; `/403` is safe. The local administrator is ready for first-login MFA enrollment;
no credentials are included in this report.

## 17. Working tree status

- HEAD: `98f0fdf` (matches `origin/main` at the reviewed baseline).
- Stage 2B implementation and acceptance evidence are **uncommitted**.
- No Git commit, push, release tag, production deployment or repository visibility
  change was performed.
- No tracked secrets; local env/credential files remain ignored.
- No actual patient information was used.

## 18. GO/NO-GO recommendation for formal closure

**GO for formal Stage 2B closure with advisories.**

The mandatory authentication, MFA, session, RBAC, branch, audit, bootstrap, database,
frontend and UI-protection gates are met with independent evidence. The two High findings
were remediated and retested. Remaining items are documented medium/low/advisory work or
later-stage scope.

**Final classification: `STAGE 2B ACCEPTED WITH ADVISORIES`.**

Formal project-owner closure and policy sign-off remain required. Stage 2C must not start
without separate authorization.
