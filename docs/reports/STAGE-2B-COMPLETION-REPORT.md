# Stage 2B — Authentication, Authorization, RBAC and Audit Completion Report

**Project:** ADCMS
**Stage:** 2B — Authentication, authorization, RBAC and audit foundation
**Date:** 2026-11-30
**Status:** Historical implementation report; subsequently accepted and formally closed
**Final classification:** **STAGE 2B COMPLETE WITH ADVISORIES**
**Baseline:** `98f0fdf` / milestone `stage-2a-v1.0.0`
**Production deployment:** None

> **Closure addendum (2026-11-30):** This report is retained as the implementation-time
> record. Independent acceptance is at `STAGE-2B-ACCEPTANCE-REVIEW.md`; formal closure
> and final evidence are at `STAGE-2B-FORMAL-CLOSURE-REPORT.md`. Statements below about
> the implementation being uncommitted describe the state when this report was written.

---

## 1. Executive summary

Stage 2B is implemented as a vertical, browser-accessible identity foundation. Staff can
sign in with password and TOTP MFA, receive a server-managed opaque session, access only
the permissions and branches granted to their roles, and use the approved account and
administrative screens. Authentication, MFA, authorization denials, user/role/branch
changes and other security events are written to the append-only audit log.

The implementation adds one migration for identity/MFA plus a second re-authentication migration (seven total), a Stage 2B RBAC catalog, identity and
audit APIs, and the authorized frontend screens. Stage 2A database regression remains
84/84, the Stage 2B security suite is 42/42, and the browser suites pass. No Stage 2C,
business module, commit, push, tag or production deployment was performed.

## 2. Requirements compliance matrix

| Requirement | Result | Evidence / limitation |
| --- | --- | --- |
| NFR-002 RBAC | **IMPLEMENTED / VERIFIED** | Permission guards, deny-by-default, 87 permissions; 42/42 security checks |
| NFR-003 branch restrictions | **IMPLEMENTED / VERIFIED** | Session-derived branch scope and cross-branch/IDOR denial tests |
| NFR-004 password hashing | **IMPLEMENTED / VERIFIED** | Argon2id 64 MiB / 3 iterations / parallelism 1 |
| NFR-005 MFA for privileged roles | **IMPLEMENTED / VERIFIED** | TOTP enrollment/challenge, encrypted secret, 10 hashed recovery codes, replay tests |
| NFR-006 session expiration | **IMPLEMENTED / VERIFIED** | 15-minute idle / 8-hour absolute defaults; logout and expiry tests |
| NFR-007 patient audit | **IN PROGRESS** | Append-only audit and patient-access interface prepared; patient module is Stage 3B |
| NFR-008 financial audit | **IN PROGRESS** | Financial-audit interface prepared; financial actions are Stage 5C |
| NFR-011 OWASP controls | **IN PROGRESS** | CSRF, rate limiting, validation, safe errors and security tests; full OWASP review Stage 9 |
| FR-008 branch restrictions | **IMPLEMENTED / VERIFIED** | Branch-scoped admin lists/actions and cross-branch denial |
| FR-016 audit trail | **IN PROGRESS** | Append-only audit service and read API; patient access events Stage 3B |
| NFR-015 privacy foundation | **PARTIAL** | Sensitive audit minimization and no PHI payloads; retention policy remains pending |

## 3. Implemented frontend screens

All screens use the approved navy/teal/light visual tokens and the existing Poppins and
component patterns. The approved reference image and design tokens were not modified.

| Route | Status | Result |
| --- | --- | --- |
| `/login` | Implemented | Accessible email/password form, generic errors, loading state |
| `/login/mfa` | Implemented | TOTP/recovery-code challenge; pending-MFA handling |
| `/account` | Implemented | Identity, roles, branches, MFA status, password change, logout |
| `/account/mfa` | Implemented | TOTP QR/manual enrollment, confirmation, one-time recovery codes |
| `/admin/users` | Implemented | User list/search/pagination/create, access editor, MFA reset |
| `/admin/roles` | Implemented | Role/permission matrix view and controlled edits |
| `/admin/audit` | Implemented | Filterable, paginated append-only audit table |
| `/403` | Implemented | Safe denial without protected data |
| `/dashboard` | Protected | Existing approved synthetic preview; now requires a session |

Screenshots: `docs/evidence/stage-2b/screenshots/` (`login`, `login-mfa`, `account`,
`account-mfa`, `admin-users`, `admin-roles`, `admin-audit`, `403`,
`dashboard-authenticated`, `account-mobile`).

## 4. Implemented API endpoints

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /api/v1/auth/login`, `POST /auth/mfa/verify`, `POST /auth/mfa/enroll`, `POST /auth/mfa/confirm`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/password/change` |
| Users | `GET /users`, `POST /users`, `PATCH /users/{id}`, `POST /users/{id}/roles`, `POST /users/{id}/branches`, `POST /users/{id}/mfa/reset` |
| Roles | `GET /roles`, `GET /roles/permissions`, `PATCH /roles/{id}` |
| Branches | `GET /branches` (read-only catalog for assignments) |
| Audit | `GET /audit-logs` |

All protected endpoints enforce session, permission, branch scope, deny-by-default and
CSRF on state-changing requests. OpenAPI is generated from the controllers; shared
request validation is enforced server-side.

## 5. Database migrations

- `20261129000600_stage2b_identity_audit`
  - `users.mfa_last_used_step`, `users.password_changed_at`
  - `sessions.token_hash` unique + `sessions.mfa_verified_at`
  - `mfa_recovery_codes` with hashed codes, unique `(user_id, code_hash)`, FK and index.
- `20261129000700_stage2b_reauth`
  - Per-session `reauth_at` for password-confirmed sensitive operations.
- Stage 2B seed (`packages/database/prisma/seed-stage2b.sql`) adds the approved RBAC
  catalog (87 permission keys) and role-permission assignments, idempotently.
- Stage 2A constraints, triggers, least-privilege hardening and append-only protections
  remain in place; hardening grants the new recovery-code table only the required
  SELECT/INSERT/UPDATE/DELETE operations.
- Fresh migration, repeated deploy, drift, backup/restore and privilege tests pass in
  the 84-test database regression suite.

## 6. Authentication and session architecture

- Argon2id password hashing with configurable 64 MiB memory, 3 iterations and
  parallelism 1; passwords are never logged or returned.
- Opaque random session token; only SHA-256 hash is stored in `sessions.token_hash`.
- `HttpOnly`, `SameSite=Lax` cookie `adcms_session`; `Secure` is configurable and must be
  enabled with TLS outside local HTTP.
- Idle and absolute expiry, sliding idle refresh, logout revocation, password-change
  revocation and session invalidation after role/branch/MFA administrative changes.
- Login rate limiting and account lockout with generic `INVALID_CREDENTIALS`; retry is
  throttled with `429` rather than a misleading success.
- CSRF double-submit token (`adcms_csrf`) required for state-changing requests except
  the public login endpoint.
- A pending-MFA session can only call MFA/account-status/logout endpoints; administration
  endpoints return `MFA_REQUIRED` until TOTP verification completes.

## 7. MFA implementation

- TOTP with SHA-1, 6 digits, 30-second periods and a ±1-step verification window.
- Secrets are encrypted with AES-256-GCM using `AUTH_ENCRYPTION_KEY`; plaintext secrets
  are never stored in the database, audit log or API responses after enrollment.
- QR provisioning via `otpauth://` and server-rendered data URL; manual base32 secret is
  available for accessibility.
- Ten single-use recovery codes, Argon2id-hashed at rest; use is atomically guarded by
  `used_at IS NULL` updates.
- TOTP replay is rejected using `users.mfa_last_used_step`.
- Sensitive MFA enrollment/confirmation and administrative role/branch/MFA/account changes require password re-authentication within a five-minute window.
- MFA verification attempts are rate-limited; successful MFA verification rotates the opaque session token.
- Privileged roles (`SUPER_ADMIN`, `CLINIC_OWNER`, `BRANCH_ADMIN` by policy) must verify
  MFA before administration. MFA reset is restricted to appropriate administrators and
  revokes sessions.
- Dependency decisions: `@node-rs/argon2` for Argon2id, `qrcode` for QR generation, and
  Node crypto for TOTP/CSRF/encryption. These are pinned and locked.

## 8. RBAC and branch authorization

- 87 approved permission keys seeded from `docs/security/RBAC-MATRIX.md`.
- Five approved roles with role-permission assignments; effective permissions are the
  union of roles.
- Global `SessionGuard`, `PermissionsGuard` and `CsrfGuard`, with deny-by-default for
  routes lacking an explicit authorization declaration.
- Session-derived branch scope; branch admins are limited to assigned branches. Explicit
  `.cross_branch` permissions are honored; object-level target checks prevent IDOR.
- User creation, role assignment and branch assignment require the matching permissions;
  role changes are Super Administrator-only; the last Super Administrator cannot be
  removed; privileged targets cannot be modified by non-super administrators.
- Authorization denials are written to audit with route/action context and no payloads.
- UI hiding is not treated as authorization; direct API denial tests pass.

## 9. Audit implementation

- Append-only `audit_logs` service with sanitization of password, token, secret, MFA and
  recovery-code fields.
- Events recorded: login success/failure, lockout, logout, password accepted/changed,
  MFA enrollment/verification/replay/reset, user create/update/deactivation, role and
  branch changes, permission changes, and authorization denials.
- `GET /audit-logs` is permission-gated and branch-scoped. Stage 2A runtime privileges
  prevent UPDATE/DELETE on audit rows.
- Patient-access and financial-action interfaces are prepared for Stage 3B/5C without
  implementing those business modules.

## 10. Administrator bootstrap instructions

The local synthetic administrator is:

- Email: `local-admin@example.invalid`
- Display name: `Synthetic Local Administrator`
- Branch: `SYN-ANG`
- Role: `SUPER_ADMIN`
- MFA: **not enabled**, so first login redirects to `/account/mfa` for enrollment.

The local password is **not included in this report**. It is stored only in the ignored
file `secrets/local-admin.env`. To access the running local application:

```bash
cd "/Users/marlontayag/Desktop/Dental Clinic Management System"
set -a; . secrets/local-admin.env; set +a
# Print the email only; read the password interactively from the ignored file.
printf 'Admin email: %s\n' "$ADMIN_EMAIL"
```

Open `http://localhost:8080/login`, sign in with the email/password from the ignored
local file, complete `/account/mfa`, and then use the dashboard/admin screens. The
bootstrap script is idempotent and **does not reset** existing credentials or MFA:

```bash
set -a; . secrets/local-admin.env; set +a
ADMIN_EMAIL="$ADMIN_EMAIL" ADMIN_DISPLAY_NAME="$ADMIN_DISPLAY_NAME" \
  ADMIN_BRANCH_CODE="$ADMIN_BRANCH_CODE" scripts/bootstrap-admin.sh
```

For a new local administrator, set `ADMIN_EMAIL`, `ADMIN_DISPLAY_NAME`,
`ADMIN_BRANCH_CODE` and provide `ADMIN_PASSWORD` (or enter it at the hidden prompt).
Never commit `secrets/local-admin.env` or a password.

## 11. Security policy configuration

Implemented as validated, configurable defaults (no frontend hard-coding):

| Policy | Default |
| --- | --- |
| Session idle timeout | 15 minutes |
| Absolute session lifetime | 8 hours |
| Failed login threshold | 5 |
| Lockout | 15 minutes |
| Password length | 15–128 characters |
| Argon2id | 64 MiB, 3 iterations, parallelism 1 |
| Privileged MFA | SUPER_ADMIN, CLINIC_OWNER, BRANCH_ADMIN |
| Recovery codes | 10 single-use |
| Cookie | `adcms_session`; HttpOnly, SameSite=Lax, Secure configurable |
| Password expiration | None |
| Remember-me | Not implemented |

`AUTH_ENCRYPTION_KEY` is required for MFA secret encryption; local development uses an
ignored key, production must use a managed secret. `AUTH_COOKIE_SECURE=true` and TLS are
required outside local HTTP.

## 12. Complete test results

Executed under Node 24.22.3 unless container-only.

| Check | Result |
| --- | --- |
| Frozen install | PASS |
| Documentation validation | PASS — 97/97 |
| Formatting / lint / typecheck | PASS |
| Prisma validate / generate | PASS |
| Migration status | PASS — 7 migrations, up to date |
| Database regression/security suite | **PASS — 84/84** |
| Stage 2B API security suite | **PASS — 42/42** |
| Unit/API tests | **PASS — 44** |
| Integration tests | **PASS — 2** |
| Playwright host suite | **PASS — 12** (including visual regression) |
| Playwright external authenticated suite | **PASS — 11**, 1 visual test skipped by design |
| Production build | PASS |
| Secret scan (local) | PASS — 0 findings |
| Gitleaks | PASS — 0 leaks |
| Dependency audit | PASS at high threshold; 0 high/critical, 2 moderate dev-only |
| Production audit | PASS — no known vulnerabilities |
| Container scans | PASS — web/API/worker/migrate 0 critical/high |
| Container health | PASS — 6/6 healthy |
| UI reference checksum | PASS |

Security tests cover valid/invalid login, rate limiting, lockout, session expiry,
logout/replay, password change, MFA enrollment/challenge/replay, recovery-code
single-use, CSRF, unauthenticated/unauthorized API access, deny-by-default, branch scope,
IDOR, privilege escalation, audit creation/minimization and session-token hashing.

## 13. Security findings and remediation

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| B-01 | High | Prisma 7 requires a driver adapter; API startup failed without `PrismaPg` | RESOLVED — adapter pinned and verified |
| B-02 | High | Generated Prisma client and native Argon2 optional packages were omitted from the deployed API image | RESOLVED — deploy copies generated client and platform bindings; runtime startup verified |
| B-03 | Medium | Login rate limiting returned 503 instead of 429 | RESOLVED — explicit 429 and rerun security test |
| B-04 | Low | Test harness did not reset Redis between lockout/rate-limit scenarios | RESOLVED in the security suite; Redis is flushed only in local test setup |
| B-05 | Medium | Concurrent first-use Redis rate-limit connections could return 503 during parallel browser login | RESOLVED — single-flight connection initialization; external authenticated Playwright rerun passes |
| B-06 | High | MFA enrollment and administrative role/MFA/branch changes lacked password re-authentication | RESOLVED — `reauth_at` session state, `POST /auth/reauthenticate`, guarded endpoints and UI password confirmation |
| B-07 | High | MFA verification had no rate limit, and successful MFA did not rotate the session token | RESOLVED — Redis MFA attempt limit, replay protection and session-token rotation after MFA |

No unresolved Critical or High security finding remains. Advisories are listed below.

## 14. UI screenshot evidence

Screenshots are under `docs/evidence/stage-2b/screenshots/` and contain synthetic
accounts only. No passwords, TOTP secrets, QR enrollment secrets, recovery codes or
session tokens are included.

- `login.png`, `login-mfa.png`, `account.png`, `account-mfa.png`
- `admin-users.png`, `admin-roles.png`, `admin-audit.png`, `403.png`
- `dashboard-authenticated.png`, `account-mobile.png`

Desktop and mobile checks passed; account mobile scroll width equals viewport width.

## 15. Approved reference checksum verification

`docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`:

`5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6`

Design tokens and the reference image are unchanged. The dashboard shell changed only in
authorized behavior (authenticated account link and functional logout); the visual
dashboard/table/KPI layout and synthetic-preview labelling remain unchanged. The host
visual regression test passes.

## 16. Local runtime status

All six `adcms-local-*` services are running and healthy. `http://localhost:8080/login`
and `/api/v1/health/ready` return 200; unauthenticated `/dashboard`, `/account` and
`/admin/*` redirect to login; `/403` renders safely. The local administrator has MFA
disabled for first-time enrollment, as required for owner inspection.

## 17. Outstanding advisories

1. **Production cookie security:** local HTTP uses `AUTH_COOKIE_SECURE=false`; production
   must enable TLS and `AUTH_COOKIE_SECURE=true`.
2. **Session cleanup:** expired sessions are rejected but no periodic purge job exists;
   retention cleanup belongs to a later operations slice.
3. **Password reset:** no email/IDP password reset or self-service recovery-code reset;
   MFA reset is administrator-controlled.
4. **Navigation:** complete permission-aware navigation and branch selector wiring remain
   Stage 2C. Direct API authorization is enforced now.
5. **Audit retention/export:** retention periods, export and full patient/financial audit
   coverage remain pending Stage 3B/5C/7 and policy approval.
6. **Key management:** `AUTH_ENCRYPTION_KEY` rotation and managed secret storage are not
   implemented; key loss would block MFA decryption.
7. **Rate limiting dependency:** Redis unavailability fails authentication closed with a
   service error; Redis HA is a deployment-stage concern.
8. **Visual sign-off:** new screens use approved tokens/components; owner visual sign-off
   for the new auth/admin compositions is recommended before release.
9. **Implementation is uncommitted** and independent acceptance has not yet occurred.

## 18. Git working tree status

- Baseline HEAD: `98f0fdf` (tag `stage-2a-v1.0.0`).
- Stage 2B implementation is **uncommitted** by authorization.
- No commit, push, release tag, repository visibility change or production deployment.
- Synthetic local/test accounts and evidence only; no actual patient information.
- `secrets/local-runtime.env` and `secrets/local-admin.env` are ignored.

## 19. GO/NO-GO recommendation for independent acceptance

**GO for independent Stage 2B acceptance review.**

All mandatory Stage 2B gates are met in the local implementation: login and MFA work,
the administrator can access authorized screens, unauthorized/expired/revoked sessions
are rejected, pending-MFA sessions cannot reach privileged APIs, branch scope and
privilege-escalation tests pass, audit records are append-only, required screens are
functional, and no Critical/High finding remains.

**Final classification: `STAGE 2B COMPLETE WITH ADVISORIES`.** Formal independent review
and project-owner approval remain required. Do not start Stage 2C.
