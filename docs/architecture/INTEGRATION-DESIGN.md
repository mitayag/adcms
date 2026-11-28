# Integration Design

**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `SYSTEM-ARCHITECTURE.md`, `API-DESIGN.md`, ADR-001/002/004/005/007

This document covers how components integrate inside the monolith, how asynchronous
work is coordinated, and how future external systems are isolated behind adapters.

---

## 1. Integration principles

1. **In-process by default.** Modules integrate through public service interfaces;
   no network hops between modules in Release 1.0.
2. **Asynchronous only where it adds value** (expiry, retention, notifications) — via
   Redis/BullMQ, never as a correctness mechanism for financial posting.
3. **Adapters at every external boundary** (storage, notifications, payments,
   accounting) so providers can change without touching domain code.
4. **Idempotency everywhere** a retry is possible.
5. **No PHI/PII in job payloads or logs** beyond identifiers needed to re-load data.

---

## 2. Web ↔ API integration

- The Next.js app performs server-side calls to the NestJS API, forwarding the session
  cookie. The browser does not hold API credentials.
- Shared Zod schemas from `packages/validation` validate forms and API payloads, so
  contracts cannot drift.
- Shared TypeScript types from `packages/shared` mirror API DTOs.
- The API is the only component that talks to PostgreSQL, Redis and storage.
- Timeouts and retries: idempotent GETs may retry; state-changing calls rely on
  idempotency keys, not blind retries.

```mermaid
sequenceDiagram
    participant U as Browser
    participant W as Next.js (server)
    participant A as API
    U->>W: form submit (session cookie)
    W->>W: validate with shared Zod schema
    W->>A: POST with session cookie + Idempotency-Key
    A-->>W: 201 / 4xx error envelope
    W-->>U: updated UI / field errors
```

---

## 3. Module-to-module integration (in-process)

Examples of allowed cross-module calls through public services:

| Caller | Callee | Purpose |
| --- | --- | --- |
| Reservations | Scheduling | Hold/confirm/release slots; re-check availability |
| Reservations | Services | Resolve price and applicable reservation fee |
| Reservations | Payments | Record deposit and refunds |
| Billing | Services | Resolve price snapshot |
| Billing | Payments | Apply deposit, compute balance |
| Payments | Billing | Lock invoice and recompute balance |
| HMO | Billing | Attach claim to invoice, compute co-pay |
| Reporting | All | Read-only projections; never mutate |

Forbidden: importing another module's repository or Prisma model directly. A module
exposes a service interface; internals stay private.

Domain events (in-process or via BullMQ when asynchronous) include:
`reservation.fee_recorded`, `appointment.confirmed`, `appointment.cancelled`,
`payment.posted`, `refund.posted`, `claim.settled`. Consumers must be idempotent.

---

## 4. Worker and job integration

| Job | Producer | Consumer | Idempotency |
| --- | --- | --- | --- |
| `reservation.expire` | Scheduler | Worker → Reservations | Re-check status; safe to run repeatedly |
| `session.purge` | Scheduler | Worker → Identity | Delete expired only |
| `retention.run` | Scheduler | Worker → Privacy | Policy-driven; audited |
| `reminder.dispatch` (future) | Event | Worker → Notifications adapter | Dedupe per appointment/channel |

Jobs carry identifiers (appointmentId, date range), not PHI. Failures retry with
backoff; poison messages go to a dead-letter queue with alerting.

---

## 5. Storage integration

**Port:** `StoragePort`

```
put(key, stream, contentType) -> { key, checksum }
get(key) -> signed stream / local path
delete(key) -> void
exists(key) -> boolean
```

- **Local adapter (1.0):** writes under `/var/lib/adcms/uploads/` (outside web root),
  randomized keys, restrictive permissions.
- **S3-compatible adapter (future):** presigned URLs; same interface.
- Metadata in `patient_documents`; content never served directly by the web server.
- Downloads always go through an authenticated API endpoint that checks permission and
  branch scope, and sets `Content-Disposition: attachment`.

---

## 6. Notification integration (future, FR-036 not approved)

- Define `NotificationPort` (`sendSms`, `sendEmail`) and a template registry.
- No provider is selected in 1.0; the interface exists only conceptually and must not
  be implemented as a stub that implies functionality.
- When approved: consent capture, opt-out, delivery status, retry and PHI-minimizing
  templates are required.

---

## 7. Payment gateway integration (future)

- Not part of 1.0. The system records payments; it does not process cards.
- Future gateway integration must use provider-hosted fields/tokens so card data never
  reaches ADCMS (BR-FIN-10), with webhook signature verification and idempotent
  reconciliation.

---

## 8. HMO integration

- Release 1.0: manual recording of providers, memberships, LOAs, claims and
  settlements.
- Coverage is a receivable; settlement posting is separate (BR-HMO-01).
- A future HMO clearinghouse adapter would map external claim statuses to the internal
  `hmo_claim_status` enum behind an anti-corruption layer.

---

## 9. Accounting and invoicing integration (future)

- 1.0 produces internal payment acknowledgments, **not** tax invoices.
- Official invoicing requires validation of Philippine requirements (OQ-031) and a
  separate design (numbering, BIR fields, immutability, export).
- Accounting export (future) is read-only from an immutable ledger snapshot.

---

## 10. Environment and configuration integration

- Configuration is layered: compiled defaults (safe) → environment variables
  (deployment) → database settings (business policy).
- Secrets come from environment/secret store; never from `system_settings`.
- Environments (development, testing, staging, production) have separate configs,
  credentials and data (NFR-022).

---

## 11. Failure modes and resilience

| Failure | Behavior |
| --- | --- |
| DB unavailable | API returns `503`; health fails; Compose restarts; no silent data loss |
| Redis unavailable | API continues for synchronous work; async jobs pause and retry |
| Storage unavailable | Uploads fail cleanly; no partial metadata commit |
| Conflict on insert | Mapped to `409`; user offered alternatives |
| Duplicate retry | Idempotency key returns original result |
| Worker crash | BullMQ redelivers; jobs idempotent |
| Migration failure | `adcms-migrate` fails the deploy; previous version remains |

---

## 12. Integration testing

- Web/API contract: shared Zod schemas + integration tests.
- Module interfaces: unit tests with real DB where constraints matter.
- Jobs: integration tests with a real Redis or an in-memory queue shim; expiry tests
  use an injected clock.
- Storage: local adapter integration test; S3 adapter tested against a compatible
  emulator when introduced.
- External adapters are tested against fakes and never required for Release 1.0 tests.

See `../testing/TESTING-STRATEGY.md` and `../testing/TEST-CASE-INVENTORY.md`.
