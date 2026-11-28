# ADR-008: Authentication and Authorization

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../security/RBAC-MATRIX.md`, `../security/SECURITY-REQUIREMENTS.md`, ADR-003, NFR-002–006

## Context

The system handles sensitive patient and financial data for multiple branches. It needs
secure, revocable staff authentication and fine-grained authorization that cannot be
bypassed by hiding UI elements.

## Decision

**Authentication:** server-managed sessions.

- Passwords hashed with Argon2id (preferred) or strong bcrypt.
- Opaque session ID in an `HttpOnly`, `Secure`, `SameSite` cookie; session state stored
  server-side (revocable) with idle + absolute timeouts.
- MFA (TOTP) required for privileged roles; recovery codes hashed, single-use.
- Login rate limiting/lockout; generic errors to prevent enumeration.
- CSRF protection on state-changing requests.

**Authorization:** explicit permission-based RBAC plus branch scope.

- Permissions are atomic keys; roles bundle them; users may hold multiple roles and
  multiple branch assignments.
- Effective access = union of role permissions ∩ branch scope.
- Every endpoint re-checks permission and branch scope server-side; deny by default.
- Object-level authorization prevents IDOR.
- Cross-branch access requires an explicit `.cross_branch` permission.
- Separation of duties for financial approvals.

## Rationale

- Server-side sessions are revocable and avoid token sprawl in a staff-only app.
- Permission keys decouple authorization from role names and support multi-role users.
- Branch scope is required by FR-008/NFR-003.
- MFA materially reduces the risk of privileged account compromise (T-10).

## Consequences

Positive:

- Revocable sessions, fine-grained and auditable access.
- Clear enforcement model testable on the negative path.

Negative / mitigations:

- Session store adds a DB dependency → indexed, purged.
- CSRF required with cookies → token + SameSite.
- Permission sprawl → governed permission catalog, seeded from RBAC matrix, reviewed.
- No SSO in 1.0 → if required later, a superseding ADR adds an identity provider.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| JWT-only stateless auth | Hard to revoke; token leakage risk; refresh complexity |
| Role-name checks only | Inflexible; violates permission-based requirement |
| Client-trusted roles/branch | Insecure (privilege escalation) |
| SSO/OIDC now | No current requirement; adds external dependency |

## Compliance

- RBAC matrix is authoritative for permission grants.
- Security tests: TC-AUTH-*, TC-RBAC-*, TC-BRANCH-003/004, TC-SEC-001/002/004/006.
