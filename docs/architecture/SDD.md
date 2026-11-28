# Software Design Description (SDD)

**Project:** ADCMS
**Document ID:** ADCMS-SDD-001
**Status:** Baseline (Stage 0)
**Related:** `SYSTEM-ARCHITECTURE.md`, `DATABASE-DESIGN.md`, `API-DESIGN.md`, ADR-001/006/007/008

---

## 1. Purpose

This SDD describes how the ADCMS modular monolith is structured internally: packages,
module boundaries, request lifecycle, cross-cutting concerns, domain services and the
design patterns used to enforce clinic rules. It guides implementation in later stages.

**Stage 1A status:** the workspace, web/API/worker foundations and shared packages
(config, validation, shared, ui, database tooling) are implemented. Only the health
API surface exists; no domain modules, models, auth or business endpoints are present.

---

## 2. Workspace layout

```text
adcms/
├── apps/
│   ├── web/        # Next.js App Router (UI + server-side session proxy)
│   ├── api/        # NestJS API (domain modules)
│   └── worker/     # BullMQ process reusing domain services
├── packages/
│   ├── database/   # Prisma schema, client, migrations, seeds (synthetic)
│   ├── shared/     # Types, enums, constants, result types
│   ├── validation/ # Zod schemas shared by web and api
│   ├── config/     # Public vs server-only configuration
│   └── ui/         # Design-system components (shadcn-based)
├── infrastructure/ # Docker, Nginx, backup, monitoring
├── scripts/        # install/deploy/update/backup/restore/rollback/healthcheck
├── tests/          # integration, e2e, security
└── docs/
```

Dependency direction: `web → shared/validation/ui`; `api → shared/validation/database`;
`worker → shared/database` and the API's exported domain services (via a shared
service package or workspace import). `packages` never import from `apps`.

---

## 3. API module design

Each NestJS module follows the same internal structure:

```text
modules/<name>/
├── <name>.module.ts
├── <name>.controller.ts        # HTTP only
├── <name>.service.ts           # public domain interface
├── <name>.repository.ts        # Prisma persistence
├── dto/                        # request/response DTOs
├── domain/                     # pure rules (pricing, transitions, availability)
├── guards/                     # module-specific permission/branch guards
└── <name>.service.spec.ts
```

Rules:

- Controllers never contain business rules; they translate HTTP to service calls.
- Services accept an `AuthContext` (actor, permissions, branch scope) and enforce
  authorization and branch scope explicitly.
- Repositories expose intention-revealing methods (`findActiveByBranch`,
  `insertHold`, `lockInvoiceForUpdate`), not generic query builders.
- Domain logic that needs heavy testing is extracted into pure functions in
  `domain/`.

### Module public interfaces (illustrative)

| Module | Public operations |
| --- | --- |
| Identity | `authenticate`, `resolveSession`, `authorize(permission, branch)`, `assignRole`, `assignBranch` |
| Branches | `create`, `update`, `setActive`, `getOperatingHours`, `getHolidays` |
| Patients | `register`, `search`, `get`, `update`, `findDuplicates`, `addDocument`, `openDocument` |
| Dentists | `register`, `assignBranch`, `setSchedule`, `addUnavailability`, `isEligible` |
| Scheduling | `getAvailability`, `holdSlot`, `confirmSlot`, `reschedule`, `reassign`, `recheckConflicts` |
| Reservations | `create`, `recordFee`, `confirm`, `reject`, `cancel`, `expire`, `applyFeeToInvoice` |
| Services | `list`, `create`, `update`, `priceFor(branch, service, date)`, `isAvailableAtBranch` |
| Billing | `createInvoice`, `addItem`, `applyAdjustment`, `recompute`, `getBalance` |
| Payments | `postPayment`, `allocate`, `reverse`, `requestRefund`, `approveRefund`, `postRefund` |
| HMO | `addProvider`, `addMembership`, `addAuthorization`, `submitClaim`, `settle`, `getReceivable` |
| Reporting | `dailyAppointments`, `dailyCollections`, `branchFinancials`, `consolidated`, … |
| Audit | `record(event)` (append-only), `query(filters)` |

---

## 4. Request lifecycle

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Next.js
    participant A as NestJS API
    participant G as Guards
    participant S as Service
    participant R as Repository
    participant DB as PostgreSQL
    B->>W: HTTPS request (session cookie)
    W->>A: Server-side call (session forwarded)
    A->>G: resolve session, permission, branch scope
    G-->>A: AuthContext or 401/403
    A->>S: validated DTO + AuthContext
    S->>S: enforce domain rules / open transaction
    S->>R: persistence intent
    R->>DB: parameterized query
    DB-->>R: rows / constraint error
    R-->>S: domain result
    S->>S: audit event (no PHI payload)
    S-->>A: result
    A-->>W: JSON response
    W-->>B: rendered UI
```

Cross-cutting middleware/guards run in order: request-id → structured logger → rate
limit → session resolution → permission guard → branch-scope guard → validation
(Zod) → controller.

---

## 5. Domain rules and patterns

| Concern | Pattern | Notes |
| --- | --- | --- |
| Appointment status | Explicit state machine | Table of allowed transitions; each transition writes history |
| Availability | Pure interval math over half-open ranges | Composable and unit-testable |
| Conflict prevention | Database exclusion constraint + retry mapping | Correctness in DB; app maps errors |
| Money | Value object (`Money`) wrapping `Decimal` | No floats; explicit currency |
| Deposit application | Single-use ledger row | UNIQUE `reservation_fee_id` |
| Payment posting | Append-only ledger + idempotency key | Retries safe |
| Refund eligibility | Pure function + transaction guard | Bounded by refundable balance |
| Branch scope | `AuthContext.branchIds` + repository assertions | Never trust client branch |
| Audit | Append-only events | Summaries only, no secrets/PHI |
| Feature configurability | Settings/policy service | No hard-coded policy |

### Transaction boundaries

- One transaction per state-changing command that must be atomic (e.g., payment +
  allocation + invoice recompute; hold + status).
- Read-only queries do not open explicit transactions unless consistency requires it.
- Long-running work (reports, backfills) is chunked; jobs are idempotent.

---

## 6. Validation and error model

- **Input validation:** shared Zod schemas in `packages/validation`, used by the web
  forms (UX) and re-validated by the API (authoritative).
- **Error shape:** stable machine code + human message + optional field errors +
  request ID.
- **HTTP mapping:** `400` validation, `401` unauthenticated, `403` forbidden,
  `404` not found (or hidden for scope), `409` conflict (slot/duplicate/idempotency
  mismatch), `422` domain rule violation, `429` rate limited, `500` unexpected.
- **No leakage:** errors never include SQL, stack traces, secrets or PHI.
- **Optimistic concurrency:** version columns or transactional re-reads where needed
  (settings version, invoice recompute).

```json
{
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "The selected slot is no longer available.",
    "fields": [],
    "requestId": "req_01H..."
  }
}
```

---

## 7. Cross-cutting concerns

| Concern | Design |
| --- | --- |
| Configuration | Typed env schema validated at boot; policy values from settings, not env where business-configurable |
| Logging | Structured JSON; request ID; redaction of sensitive keys |
| Audit | `AuditService.record` called by services, never controllers only |
| Idempotency | Middleware/service extract key; unique constraint; replay returns original |
| Rate limiting | Per-IP and per-account on auth and sensitive endpoints |
| CSRF | Token for state-changing requests; SameSite cookies |
| Caching | Conservative; no caching of patient/financial data without explicit design |
| Feature flags | Allow proposed features to stay off until approved |

---

## 8. Background jobs

| Job | Trigger | Guarantee |
| --- | --- | --- |
| Reservation expiry | Schedule (e.g., every 5 min) | Idempotent; re-checks status before release |
| Session purge | Schedule | Idempotent |
| Retention/anonymization | Schedule | Policy-driven; audited |
| Report precompute (optional) | Schedule | Idempotent, replace-by-key |
| Reminder dispatch (future) | Event | Disabled until FR-036 approved |

Jobs live in the worker; they call the same domain services as the API to avoid rule
duplication.

---

## 9. Design for testability

- Pure functions for availability, pricing, transition rules, refund math.
- Repository interfaces allow integration tests against real PostgreSQL.
- Constraint tests never mock the database.
- Time is injected (`Clock`) to make expiration and policy tests deterministic.
- IDs and idempotency keys are injectable for deterministic test fixtures.

---

## 10. Dependencies (to be pinned in Stage 1)

Exact versions are decided and pinned in Stage 1A/1B. Baseline: Next.js, React,
TypeScript, Tailwind CSS, shadcn/ui, FullCalendar; NestJS, Prisma, PostgreSQL driver,
Redis/BullMQ; Zod; Argon2; Jest, Vitest, Playwright; ESLint, Prettier. No unapproved
major dependency may be added without an ADR (AGENTS.md rule 26).
