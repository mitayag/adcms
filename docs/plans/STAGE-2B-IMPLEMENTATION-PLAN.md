# Stage 2B — Authentication, Authorization, RBAC and Audit Implementation Plan

**Project:** ADCMS
**Stage:** 2B — Authentication, authorization, RBAC and audit foundation
**Status:** **IMPLEMENTED — FORMALLY CLOSED WITH ADVISORIES**
**Depends on:** Accepted Stage 2A database foundation
**Primary requirements:** NFR-002–NFR-008, NFR-011; FR-008, FR-016
**Supporting requirements:** NFR-015 (audit/privacy foundation), NFR-030/NFR-031
**Authority:** `docs/PROJECT-ROADMAP.md`, `docs/development/IMPLEMENTATION-PLAN.md`,
`docs/requirements/SRS.md`, `docs/security/RBAC-MATRIX.md`,
`docs/security/SECURITY-REQUIREMENTS.md`, `docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md`,
`docs/design/SCREEN-INVENTORY.md`, `docs/design/NAVIGATION-STRUCTURE.md`,
`docs/architecture/API-DESIGN.md`

> This plan prepares Stage 2B only. No Stage 2B code, migration, UI screen or endpoint
> is implemented by this document. Starting implementation requires separate project
> owner authorization after Stage 2A closure.

---

## 1. Objective

Deliver a secure, vertical identity foundation: staff login, MFA for privileged roles,
server-managed sessions, permission and branch enforcement on every protected request,
and append-only audit of authentication, authorization and patient-record events.

The stage must be usable end to end (login → session → authorized API → audited action)
while remaining within the approved modular-monolith architecture and the approved UI
design baseline.

## 2. Authorized scope

### In scope

- Identity module: users, password hashing, login/logout, sessions, MFA challenge,
  account settings, MFA enrollment/recovery.
- RBAC: roles, permissions, role-permission assignment, user-role assignment, effective
  permission calculation, deny-by-default guards.
- Branch scope: user branch assignments, session-derived active branch, branch guard and
  cross-branch permission enforcement.
- Audit module: append-only audit service and audit-read API for security, patient-access
  and financial events available in this stage.
- Stage 2B database migration(s) needed for session/MFA/recovery state and permission
  seed data.
- Stage 2B API endpoints and OpenAPI contracts.
- Stage 2B frontend screens listed in §7, using the approved UI tokens/components.
- Unit, integration, security, E2E and visual-regression tests for the above.
- Documentation, RTM status, test inventory, security evidence and stage report.

### Explicitly out of scope

- Business modules: branches management (3A), patients (3B), dentists (3C), scheduling
  (4A–4C), services/pricing (5A), billing/payments (5B/5C), HMO (6), reports (7).
- Real dashboard data, KPI wiring, branch selector business behavior and complete
  permission-aware navigation (Stage 2C/7).
- Patient portal, external identity providers, SMS MFA, production deployment.
- Deferred financial business rules and any Stage 2A schema rewrite.
- Changes to the approved dashboard image, palette, typography or layout.

## 3. Requirements and acceptance mapping

| Requirement | Stage 2B implementation | Acceptance evidence |
| --- | --- | --- |
| NFR-002 RBAC | Permission-based guards; deny-by-default; role/permission assignment | TC-RBAC-001/002/003; security tests |
| NFR-003 branch restrictions | Session branch scope; branch guard; cross-branch permission | TC-BRANCH-003/004 |
| NFR-004 password hashing | Argon2id; constant-time verification; no plaintext logs | TC-AUTH-001/005 |
| NFR-005 MFA | TOTP enrollment/challenge for privileged roles; hashed recovery codes | TC-RBAC-004; MFA tests |
| NFR-006 sessions | Server-side sessions; idle/absolute expiry; revocation | TC-AUTH-001/003/004 |
| NFR-007 patient audit | Audited access/change hooks ready for Stage 3B; audit append-only | TC-AUD-001/003/004 |
| NFR-008 financial audit | Audit service supports financial actions; payment module remains 5C | Audit integration contract |
| NFR-011 OWASP | CSRF, rate limiting, validation, headers, safe errors, IDOR tests | TC-AUTH-002, TC-SEC-001/004/006 |
| FR-008 cross-branch restrictions | Branch/cross-branch permission enforcement | TC-BRANCH-003/004 |
| FR-016 audit trail | Append-only audit view and service | TC-AUD-001/003/004 |

NFR-015 is addressed only to the extent needed for audit/privacy-safe logging; full
retention policy remains a later approved policy decision.

## 4. Database changes and dependencies

The Stage 2A schema already provides `users`, `roles`, `permissions`, `user_roles`,
`role_permissions`, `user_branches`, `sessions`, `audit_logs` and related FKs.

### 4.1 Required Stage 2B migration(s)

- Add `sessions.mfa_verified_at timestamptz NULL` so a password-only session cannot
  perform privileged actions until TOTP is verified.
- Add `mfa_recovery_codes`:
  - `id uuid PK`, `user_id uuid FK RESTRICT`, `code_hash text NOT NULL`,
    `used_at timestamptz NULL`, `created_at timestamptz NOT NULL`.
  - Index `(user_id)`, unique `(user_id, code_hash)`; no plaintext codes.
- Optionally add `users.password_changed_at timestamptz NULL` for session invalidation
  after password changes; decide during implementation.
- Seed the five system roles and the approved permission keys from
  `docs/security/RBAC-MATRIX.md`, including explicit `.cross_branch` permissions.
- Add no patient/financial/business tables. Any schema change requires a new Prisma
  migration, review, rollback note and repeatable tests.

### 4.2 Semantic rules

- Users may hold multiple roles; effective permissions are the union.
- Users may be assigned to multiple branches; one primary branch is supported.
- Branch IDs are derived from the session/user assignments; a request `branchId` is
  accepted only within scope.
- A missing role/permission/branch assignment denies access by default.
- Audit rows are append-only; the runtime DB role cannot update/delete them.
- Session/MFA changes and authorization denials are audited without secrets or PHI.

### 4.3 Dependencies

- Stage 2A schema, roles, hardening and migrations.
- PostgreSQL session/audit persistence.
- Redis-backed rate limiting (existing Redis service).
- Approved dependencies for Argon2id, TOTP and QR enrollment; dependency approval and
  an ADR are required before adding packages.
- Shared Zod validation schemas for auth/user DTOs.

## 5. Authentication and session design

- **Password storage:** Argon2id with per-user salt and tuned memory/time parameters;
  never reversible; no password material in logs, audit summaries or API responses.
- **Session token:** cryptographically random opaque token; store the server-side
  session record; set an `HttpOnly`, `Secure` (production), `SameSite=Lax` cookie.
- **Session lifecycle:** configurable idle and absolute timeouts; rotate on login;
  revoke on logout, password change, MFA reset and administrative revocation.
- **Login:** generic failure response to avoid account enumeration; failed-login counter
  and lockout/backoff; rate limiting by IP and account.
- **MFA:** TOTP for privileged roles; encrypted MFA secret at rest; one-time recovery
  codes stored as hashes; enrollment requires password re-authentication; MFA challenge
  occurs before a session is marked fully privileged.
- **CSRF:** state-changing browser requests require a CSRF token consistent with the
  approved cookie policy; login and health endpoints handled explicitly.
- **Re-authentication:** required for MFA reset, role changes and other high-risk
  operations.
- **Safe errors:** 401 unauthenticated, 403 forbidden, 429 throttled; no internal
  details or user existence leaks.

Provisional policy values (to be confirmed by the owner before implementation):
idle timeout, absolute timeout, lockout threshold/duration, Argon2 parameters, MFA
recovery-code count and session cookie name. Values must be configurable, not hardcoded
in UI.

## 6. Authorization and branch-scope design

- **Authentication guard:** resolves the session, user, roles, permissions and branch
  assignments; rejects missing/expired/revoked sessions.
- **Permission guard:** requires an explicit permission; routes without a declared
  permission are denied by default.
- **Branch guard:** checks the target branch against session branch scope; supports
  explicit `.cross_branch` permissions where approved.
- **Object-level checks:** every read/write verifies ownership/branch at the service or
  repository boundary; never trust `branchId`, `userId`, `role` or permission claims from
  the client.
- **Effective permissions:** union of role permissions; no wildcard unless an explicit
  approved permission; deny by default.
- **Service boundaries:** controllers contain no business rules; repositories accept an
  explicit authorization/branch context; audit writes occur in the same transaction as
  the security-relevant change where applicable.
- **Cross-cutting:** request IDs and structured logs; no PHI/PII payloads in logs;
  authorization failures audited.

## 7. API scope

### 7.1 Authentication and identity

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/login` | Public, rate limited | Password login; creates pending/privileged session |
| POST | `/api/v1/auth/mfa/verify` | Pending session | Verify TOTP or recovery code; mark session MFA-verified |
| POST | `/api/v1/auth/mfa/enroll` | Authenticated | Begin TOTP enrollment; return QR/provisioning data |
| POST | `/api/v1/auth/mfa/confirm` | Authenticated | Confirm TOTP and issue recovery codes |
| POST | `/api/v1/auth/logout` | Authenticated | Revoke current session |
| GET | `/api/v1/auth/me` | Authenticated | Actor, roles, permissions, branches, MFA state |
| POST | `/api/v1/auth/password/change` | Authenticated | Re-authenticated password change |

### 7.2 Administration

| Method | Path | Permission | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/users` | `user.read` | Paginated user list |
| POST | `/api/v1/users` | `user.create` | Create synthetic/staff user |
| PATCH | `/api/v1/users/{id}` | `user.update` | Update non-privileged profile/state |
| POST | `/api/v1/users/{id}/roles` | `user.role.manage` | Assign/revoke roles |
| POST | `/api/v1/users/{id}/branches` | `user.branch.manage` | Assign/revoke branches |
| GET | `/api/v1/roles`, `/api/v1/permissions` | `role.read` | Role/permission catalog |
| POST/PATCH | `/api/v1/roles/{id}` | `role.manage` | Controlled role/permission changes |
| GET | `/api/v1/audit-logs` | `audit.read` | Paginated, filtered audit query |

All non-public endpoints require a valid session and the declared permission; branch
scope is enforced for branch-owned results. OpenAPI and shared validation schemas must be
updated with the implementation.

## 8. Frontend scope

Every screen must use the approved ADCMS UI Design Baseline v1.0 tokens and component
patterns; no new palette, typography, radius or generic template. The approved reference
image must remain unmodified.

| Route | Screen | Access | Stage 2B treatment |
| --- | --- | --- | --- |
| `/login` | Login | Public | Email/password form; generic errors; rate-limit feedback |
| `/login/mfa` | MFA challenge | Pending session | TOTP/recovery-code challenge; no authenticated data |
| `/account` | Account settings | Authenticated | Profile, password change, MFA status |
| `/account/mfa` | MFA enrollment | Authenticated | QR/manual secret, confirmation, recovery codes |
| `/admin/users` | User management | `user.read` | List, create/edit, role/branch assignments, MFA status |
| `/admin/roles` | Roles & permissions | `role.read` | Role/permission matrix view and controlled edits |
| `/admin/audit` | Audit logs | `audit.read` | Filtered append-only audit table |
| `/403` | Unauthorized | Authenticated | Safe denial, no data leakage |
| `/dashboard` | Dashboard | Authenticated | Existing synthetic preview remains; no real data or business wiring in 2B |

The UI must preserve the existing dashboard visual baseline and clearly retain the
synthetic-preview labelling until a later authorized stage supplies real data. Stage 2C
owns the full permission-aware shell/navigation and branch selector wiring.

## 9. Security controls and tests

- Server-side authorization on every protected endpoint; UI hiding is not authorization.
- Parameterized Prisma queries only; Zod/shared validation on all inputs.
- Cookie flags, CSRF, session fixation prevention, secure random tokens.
- Rate limiting and lockout for login/MFA; generic errors.
- MFA secret encryption and recovery-code hashing; no plaintext secret logging.
- Audit append-only; no passwords/tokens/PHI in audit summaries.
- Dependency approval for Argon2id/TOTP libraries; vulnerability scans remain gating.
- Security tests: TC-AUTH-001…005, TC-RBAC-001…004, TC-BRANCH-003/004,
  TC-AUD-001/003/004, TC-SEC-001/004/006.
- Integration tests use real PostgreSQL; do not mock constraints or session persistence.
- E2E: login, MFA challenge, logout, account/MFA enrollment, 403, admin user/role/audit
  read, protected API denial and session expiry.
- Visual: login/account/admin screens at desktop and mobile; dashboard baseline
  regression; approved image checksum unchanged.

## 10. Implementation sequence (vertical slices)

1. **Schema and seed:** add the Stage 2B migration(s), seed roles/permissions, synthetic
   staff/branch assignments; run fresh/repeat/drift/rollback checks.
2. **Identity core:** password hashing, session store, login/logout, me, cookie/CSRF
   handling; unit and integration tests.
3. **MFA:** TOTP enrollment/challenge, encrypted secrets, recovery codes; security tests.
4. **RBAC/branch guards:** permission guard, branch guard, deny-by-default, effective
   permissions; integration/security tests.
5. **Admin/audit APIs:** users, roles, audit read; audit writes and pagination.
6. **Frontend:** login/MFA/account, 403, admin users/roles/audit using approved design
   system; E2E/visual tests.
7. **Hardening:** rate limiting, headers, safe logging, session revocation, dependency
   scan; stage report/evidence.

Each slice must preserve existing Stage 1A/1B/2A functionality and must not start Stage
2C or any business module.

## 11. Acceptance criteria

- Unauthenticated requests to protected endpoints return 401; unauthorized requests
  return 403; missing permissions are denied by default.
- Valid login creates a server-side session with an HttpOnly/Secure cookie; logout and
  expiry revoke it; replay fails.
- Privileged roles require MFA; TOTP and one-time recovery codes work.
- Passwords use Argon2id (or approved equivalent); no plaintext credentials are stored
  or logged.
- Roles combine permissions; branch scope is derived from session and enforced on
  reads/writes; cross-branch access requires explicit permission.
- Login, logout, MFA, authorization denial and patient-record access/change events are
  audited with actor, time, branch/action context and no sensitive payloads.
- Admin user/role/audit screens work for authorized roles and are denied to others.
- Login/account/admin screens follow the approved UI baseline and pass visual,
  responsive and accessibility checks; the approved dashboard image checksum is unchanged.
- All planned test IDs pass; security review finds no unresolved Critical/High issue.
- Migration status is clean, drift is zero, and backup/restore remains tested.
- No Stage 2C shell/navigation or business module is implemented.

## 12. Deferred items and open decisions

- Exact idle/absolute session timeout, lockout thresholds, password policy, MFA recovery
  count and cookie name require owner approval.
- Dashboard real data, KPI wiring, branch selector behavior and complete permission-aware
  navigation are Stage 2C/7.
- Budget/approval rules, refund separation-of-duties and financial action auditing are
  Stage 5C; Stage 2B provides the audit foundation.
- Patient access-audit hooks are prepared in Stage 2B and exercised fully in Stage 3B.
- Password reset via email, external IdP, SMS MFA and patient portal are not in scope.
- MFA enrollment UI may require owner visual approval if it extends beyond the approved
  baseline components; no new palette or generic template is permitted.

## 13. Exit and stop conditions

Stage 2B is complete only when its acceptance criteria and security tests pass with
evidence and an independent review is completed. **Stop at the Stage 2B boundary.** Do
not implement business modules, deploy production, change repository visibility, or
start Stage 2C without explicit authorization.

**Current state:** Stage 2B is formally closed with advisories. See
`docs/reports/STAGE-2B-FORMAL-CLOSURE-REPORT.md`. Stage 2C is not authorized; the
proposed Stage 2P privacy foundation is also not authorized.
