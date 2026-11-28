# ADR-003: Multi-Branch Data Model and Authorization Boundary

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../security/RBAC-MATRIX.md`, `../architecture/DATABASE-DESIGN.md`, FR-001–008, NFR-003

## Context

The clinic operates multiple branches sharing authorized patient records. Requirements
demand centralized data (FR-002/006) **and** branch-level access restrictions (FR-008)
with explicit cross-branch authorization. Centralization must not imply unrestricted
access.

## Decision

1. Treat **branch as a first-class authorization dimension**.
2. Branch-owned records (`appointments`, `invoices`, `payments`, `refunds`,
   `patient_documents`, HMO claims/settlements) carry `branch_id`.
3. `patients` is a **global identity** (one patient) but visibility is controlled by
   branch assignment plus an explicit `patient.read.cross_branch` permission.
4. Users may be assigned to multiple branches (`user_branches`); dentists to multiple
   branches (`dentist_branches`).
5. Every request derives branch scope from the session; client-supplied `branchId` is
   validated against scope, never trusted for authorization.
6. Repositories must filter/assert branch scope; cross-branch queries require explicit
   permission and justification.

## Rationale

- Satisfies both centralization and least privilege.
- Supports a patient visiting another branch without re-registration.
- Keeps financial and operational records attributable to a branch for reporting
  (FR-007, FR-053, FR-070).
- Prevents accidental cross-branch data exposure (T-02).

## Consequences

Positive:

- Clear, enforceable isolation; auditable access.
- Correct branch-level and consolidated reporting.

Negative / mitigations:

- More complex queries and guards → enforce via shared branch-scope guard and
  repository conventions; tests for every endpoint.
- Risk of missing a filter → negative security tests and code review checklist.
- Cross-branch workflows (e.g., dentist travels) need careful scheduling → travel
  buffer policy (configurable) and explicit permissions.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| Fully separate DB per branch | Violates centralized patient identity and consolidated reporting |
| Single global access (no branch scope) | Violates FR-008/NFR-003 and privacy |
| Branch ID trusted from client | Insecure (IDOR/cross-branch bypass) |

## Compliance

- RBAC matrix defines scope per permission (`B`, `ALL`, `CROSS`, `O`).
- Security tests TC-BRANCH-003/004, TC-SEC-002.
