# Development Standards

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `AGENTS.md`, `GIT-WORKFLOW.md`, `../architecture/SDD.md`, `../testing/TESTING-STRATEGY.md`

These standards apply to all human and AI contributors. They are enforced by tooling
(lint, typecheck, tests, CI) where possible and by review otherwise.

---

## 1. Language and tooling

- **TypeScript strict mode** everywhere; no `any` without a written justification
  comment and review approval.
- **pnpm workspaces**; no npm/yarn lockfiles.
- **ESLint + Prettier** are the source of truth; format on save and in CI.
- **Node.js LTS** pinned in `.nvmrc` / engine field (versions finalized in Stage 1A).
- No unapproved major dependencies (AGENTS.md rule 26).
- No `console.log` in committed code; use the structured logger.

---

## 2. Repository structure and boundaries

- `apps/web` (Next.js), `apps/api` (NestJS), `apps/worker` (BullMQ).
- `packages/shared` (types/enums/constants), `packages/validation` (Zod),
  `packages/database` (Prisma), `packages/ui` (components).
- Dependency direction: `apps → packages`; `packages` never import `apps`.
- API modules are isolated; cross-module calls use public services, never another
  module's repository or Prisma model.
- Shared validation schemas are used by web and API; no duplicated rules.

---

## 3. Layering

```
controller → service → repository → Prisma → PostgreSQL
```

- Controllers: HTTP concerns only (auth context, validation, response shaping).
- Services: domain rules, authorization, transactions, audit, events.
- Repositories: persistence only; intention-revealing methods; no HTTP concerns.
- Domain logic that needs testing is a pure function in `domain/`.

---

## 4. TypeScript and naming

- Domain language: patient, appointment, reservation, invoice, payment, refund, HMO
  claim, receivable, settlement.
- Use `camelCase` for variables/functions, `PascalCase` for types/components,
  `SCREAMING_SNAKE_CASE` for constants/enums (or project convention once set).
- Avoid abbreviations that obscure meaning; no single-letter names outside tight loops.
- Prefer `readonly` and immutable data where practical.
- Public functions and non-trivial logic carry TSDoc explaining intent/invariants.
- No commented-out code, no unexplained TODOs (must reference an issue and owner).

---

## 5. API conventions

- REST under `/api/v1`; consistent resource naming; plural nouns.
- All endpoints declare authentication, permission key and branch scope.
- Money as decimal strings; times as ISO-8601 UTC.
- Cursor pagination; allow-listed filters/sorts.
- Stable error envelope: `{ error: { code, message, fields?, requestId } }`.
- Idempotency keys on payments/refunds/settlements/invoice issue.
- OpenAPI kept in sync; breaking changes require a version/ADR.

---

## 6. Database and migrations

- Prisma is the schema source of truth; migrations generated, reviewed, never
  hand-edited after apply.
- Additive-first (nullable → backfill → constraint); destructive changes require
  approval and a backup checkpoint.
- Constraint-critical invariants live in the database: exclusion constraints, unique
  keys, checks, FKs.
- Money `NUMERIC(14,2)`; timestamps `timestamptz`; half-open ranges for scheduling.
- Every migration has forward and documented rollback steps; tested in CI.
- Seeds are development-only and synthetic.

---

## 7. Security coding rules

- Enforce authorization server-side on every endpoint; deny by default.
- Never trust client `branchId`, `userId`, `role`, `price`, `total`.
- Use parameterized queries only (Prisma); no string-built SQL.
- All state-changing requests CSRF-protected; cookies HttpOnly/Secure/SameSite.
- Hash passwords with Argon2id (preferred) or strong bcrypt.
- Validate uploads (type/size), store outside web root, serve via authenticated
  download endpoints.
- Never log secrets, tokens, full card data or unnecessary PHI; redact centrally.
- Secrets only from environment/secret store.
- Run dependency and container scans in CI; do not merge high/critical findings
  without an approved exception.

---

## 8. Testing standards

- New behavior and bug fixes require tests.
- Unit: pure rules (availability, pricing, transitions, refund math) — Jest/Vitest.
- Integration: API + real PostgreSQL for constraints, transactions, RBAC, branch
  isolation; never mock DB for constraint tests.
- E2E: Playwright for critical journeys.
- Security: negative tests proving denial (IDOR, cross-branch, upload abuse, rate
  limits).
- Tests map to requirement IDs and `TC-*` IDs; update
  `../testing/TEST-CASE-INVENTORY.md` and the RTM.
- Deterministic, isolated, no arbitrary sleeps, synthetic data.

---

## 9. Frontend standards

- Next.js App Router; server components by default; client components only when needed.
- Tailwind + shadcn/ui; design tokens from branding guidelines.
- Semantic HTML; WCAG 2.1 AA target; keyboard operable; visible focus.
- Forms use shared Zod schemas; server errors mapped to fields.
- All screens implement loading, empty, error, success and forbidden states.
- No decorative card grids; information density with clarity.
- Responsive desktop/tablet/mobile.

---

## 10. Logging and observability

- Structured JSON logs with request IDs.
- Log security/financial/patient-access events via the audit service.
- No PHI/PII/secrets in logs; redact known sensitive keys.
- Health/readiness endpoints; container health checks.
- Errors are actionable and never expose internals to clients.

---

## 11. Documentation and changelog

- Update docs with behavior/architecture changes.
- Update `CHANGELOG.md` for user-visible changes.
- Update RTM and test inventory.
- ADR for architectural decisions; supersede rather than delete.
- Distinguish approved vs proposed vs assumption vs open question.

---

## 12. Code review checklist

- [ ] Requirements/IDs referenced.
- [ ] Authorization and branch scope enforced server-side.
- [ ] Money uses decimal; no floats.
- [ ] Transactions/constraints protect invariants.
- [ ] Tests added/updated; actual results reported.
- [ ] No secrets/PHI; synthetic data only.
- [ ] Migrations reviewed with rollback.
- [ ] Docs/changelog/RTM updated.
- [ ] Accessibility and responsive behavior considered.
- [ ] No unrelated changes; scope respected.
