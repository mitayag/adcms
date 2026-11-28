# API Design

**Project:** ADCMS
**Document ID:** ADCMS-API-001
**Status:** Design baseline (Stage 0) — no API is implemented
**Related:** `SDD.md`, `../security/RBAC-MATRIX.md`, `DATABASE-DESIGN.md`

---

## 1. Conventions

| Concern | Convention |
| --- | --- |
| Style | REST over HTTPS, JSON |
| Base path | `/api/v1` |
| Versioning | Path version; breaking changes require a new version or ADR |
| Auth | Server session cookie (HttpOnly/Secure/SameSite); MFA challenge for privileged |
| Content type | `application/json` (uploads use multipart to a dedicated endpoint) |
| IDs | UUID strings; human-readable numbers (patient_no, invoice_no) are separate |
| Money | Decimal strings (e.g., `"1250.00"`), never JSON floats |
| Time | ISO-8601 UTC (`2026-11-28T01:00:00Z`); UI renders Asia/Manila |
| Pagination | Cursor-based (`?cursor=&limit=`), default 25, max 100 |
| Filtering/sorting | Explicit allow-listed query params; no arbitrary field access |
| Idempotency | `Idempotency-Key` header on payments/refunds/settlements/invoice issue |
| OpenAPI | Generated/maintained as the contract; published for staff integrations |
| Errors | Stable `error.code` + message + `requestId` (see SDD §6) |

---

## 1.1 Implemented endpoints (Stage 1A)

Only foundation endpoints exist; all business resources remain design targets.

| Method | Path | Purpose | Status |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | Liveness (no secrets) | Implemented |
| GET | `/api/v1/health/ready` | Readiness via real PostgreSQL `SELECT 1` + Redis `PING`; `503` when required dependencies are down/unconfigured | Implemented (Stage 1B) |
| GET | `/api/v1/docs` | Swagger UI | Implemented |
| GET | `/api/v1/docs-json` | OpenAPI document | Implemented |

The API also implements the documented error envelope, request IDs, restricted CORS,
Zod validation foundation and structured request logging. No authentication or business
endpoints are implemented in Stage 1A.

## 2. Auth context and authorization

Every endpoint declares:

1. **Authentication** — required except `POST /auth/login` and health checks.
2. **Permission key(s)** — e.g., `patient.read`, `payment.refund`.
3. **Branch scope** — `branch` (session-scoped) or `cross-branch` (explicit
   permission).

The server derives `userId`, permissions and branch IDs from the session. A
client-supplied `branchId` is only accepted if it is within the session's scope, and
never used for authorization decisions. Deny by default.

Common response codes: `401` unauthenticated, `403` forbidden (wrong permission or
branch), `409` conflict, `422` domain rule, `429` rate limited.

---

## 3. Resource endpoints (planned)

> These are design targets. Implementation happens in the stage indicated; none exist
> in Stage 0. Permission keys are indicative and finalized in the RBAC matrix.

### 3.1 Authentication and identity

| Method | Path | Permission | Stage | Notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | public | 2B | Rate limited; issues session |
| POST | `/auth/mfa/verify` | authenticated | 2B | TOTP challenge for privileged |
| POST | `/auth/logout` | authenticated | 2B | Revokes session |
| GET | `/auth/me` | authenticated | 2B | Actor, roles, permissions, branches |
| GET | `/users` | `user.read` | 2B | Super Admin |
| POST | `/users` | `user.create` | 2B | |
| PATCH | `/users/{id}` | `user.update` | 2B | |
| POST | `/users/{id}/roles` | `user.role.manage` | 2B | |
| POST | `/users/{id}/branches` | `user.branch.manage` | 2B | |
| GET | `/roles` / `/permissions` | `role.read` | 2B | |

### 3.2 Branches

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/branches` | `branch.read` | 3A |
| POST | `/branches` | `branch.create` | 3A |
| PATCH | `/branches/{id}` | `branch.update` | 3A |
| POST | `/branches/{id}/activate` | `branch.activate` | 3A |
| PUT | `/branches/{id}/operating-hours` | `branch.hours.manage` | 3A |
| PUT | `/branches/{id}/holidays` | `branch.holiday.manage` | 3A |
| POST | `/branches/{id}/staff` | `branch.staff.assign` | 3A |

### 3.3 Patients

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/patients?q=` | `patient.read` (+ cross-branch) | 3B |
| POST | `/patients` | `patient.create` | 3B |
| GET | `/patients/{id}` | `patient.read` | 3B |
| PATCH | `/patients/{id}` | `patient.update` | 3B |
| GET | `/patients/{id}/duplicates` | `patient.duplicate.review` | 3B |
| GET | `/patients/{id}/appointments` | `patient.read` + `appointment.read` | 4A |
| GET | `/patients/{id}/payments` | `patient.read` + `payment.read` | 5C |
| POST | `/patients/{id}/documents` | `patient.document.upload` | 3B |
| GET | `/patients/{id}/documents/{docId}/download` | `patient.document.read` | 3B |

### 3.4 Dentists

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/dentists` | `dentist.read` | 3C |
| POST | `/dentists` | `dentist.create` | 3C |
| PATCH | `/dentists/{id}` | `dentist.update` | 3C |
| POST | `/dentists/{id}/branches` | `dentist.branch.assign` | 3C |
| PUT | `/dentists/{id}/schedules` | `dentist.schedule.manage` | 3C |
| POST | `/dentists/{id}/unavailability` | `dentist.availability.manage` | 3C |
| PUT | `/dentists/{id}/eligibility` | `dentist.eligibility.manage` | 3C/5A |
| GET | `/dentists/{id}/appointments` | `appointment.read` | 4A |

### 3.5 Scheduling and appointments

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/availability?branchId=&serviceId=&dentistId=&from=&to=` | `appointment.read` | 4A |
| POST | `/appointments` | `appointment.create` | 4B |
| GET | `/appointments` | `appointment.read` | 4A |
| GET | `/appointments/{id}` | `appointment.read` | 4A |
| POST | `/appointments/{id}/confirm` | `reservation.confirm` | 4B |
| POST | `/appointments/{id}/reject` | `reservation.reject` | 4B |
| POST | `/appointments/{id}/cancel` | `appointment.cancel` | 4C |
| POST | `/appointments/{id}/reschedule` | `appointment.reschedule` | 4C |
| POST | `/appointments/{id}/check-in` | `appointment.checkin` | 4B |
| POST | `/appointments/{id}/start` | `appointment.start` | 4B |
| POST | `/appointments/{id}/complete` | `appointment.complete` | 4B |
| POST | `/appointments/{id}/no-show` | `appointment.noshow` | 4C |
| POST | `/appointments/{id}/reassign` | `appointment.reassign` | 4A |
| POST | `/appointments/{id}/reservation-fee` | `reservation.fee.record` | 4C |
| POST | `/appointments/{id}/reservation-fee/refund` | `reservation.refund` | 4C |

### 3.6 Services and pricing

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/service-categories` | `service.read` | 5A |
| GET | `/services` | `service.read` | 5A |
| POST | `/services` | `service.create` | 5A |
| PATCH | `/services/{id}` | `service.update` | 5A |
| POST | `/services/{id}/deactivate` | `service.deactivate` | 5A |
| PUT | `/services/{id}/branch-prices` | `service.price.manage` | 5A |
| PUT | `/services/{id}/branches` | `service.availability.manage` | 5A |

### 3.7 Billing and payments

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| POST | `/invoices` | `invoice.create` | 5B |
| GET | `/invoices` | `invoice.read` | 5B |
| GET | `/invoices/{id}` | `invoice.read` | 5B |
| POST | `/invoices/{id}/items` | `invoice.update` | 5B |
| POST | `/invoices/{id}/adjustments` | `invoice.adjust` | 5C |
| POST | `/invoices/{id}/issue` | `invoice.issue` | 5B |
| POST | `/invoices/{id}/void` | `invoice.void` | 5C |
| POST | `/payments` | `payment.record` | 5C |
| GET | `/payments` | `payment.read` | 5C |
| POST | `/payments/{id}/reverse` | `payment.reverse` | 5C |
| POST | `/refunds` | `payment.refund` | 5C |
| POST | `/refunds/{id}/approve` | `payment.refund.approve` | 5C |
| POST | `/refunds/{id}/post` | `payment.refund` | 5C |
| GET | `/payments/{id}/acknowledgment` | `payment.read` | 5C |

### 3.8 HMO

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET/POST | `/hmo/providers` | `hmo.provider.read/manage` | 6 |
| POST | `/patients/{id}/hmo-memberships` | `hmo.membership.manage` | 6 |
| POST | `/hmo/memberships/{id}/authorizations` | `hmo.authorization.manage` | 6 |
| POST | `/hmo/claims` | `hmo.claim.manage` | 6 |
| POST | `/hmo/claims/{id}/settle` | `hmo.settlement.manage` | 6 |
| GET | `/hmo/receivables` | `hmo.receivable.read` | 6 |

### 3.9 Reporting

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/reports/appointments/daily` | `report.appointments` | 7 |
| GET | `/reports/collections/daily` | `report.collections` | 7 |
| GET | `/reports/financial/branch` | `report.financial.branch` | 7 |
| GET | `/reports/dentists/utilization` | `report.dentist` | 7 |
| GET | `/reports/payments/methods` | `report.payments` | 7 |
| GET | `/reports/reservations` | `report.reservations` | 7 |
| GET | `/reports/balances/outstanding` | `report.balances` | 7 |
| GET | `/reports/hmo` | `report.hmo` | 7 |
| GET | `/reports/consolidated` | `report.consolidated` | 7 |
| GET | `/reports/appointments/cancelled-no-show` | `report.appointments` | 7 |

### 3.10 Audit, settings and health

| Method | Path | Permission | Stage |
| --- | --- | --- | --- |
| GET | `/audit-logs` | `audit.read` | 2B |
| GET/PUT | `/settings` | `settings.read/manage` | 2B/3A |
| GET | `/health/live` | public (internal) | 1B |
| GET | `/health/ready` | public (internal) | 1B |

---

## 4. Representative request/response

### 4.1 Record a split payment

```http
POST /api/v1/payments
Idempotency-Key: 0f3b7c2e-...
Content-Type: application/json

{
  "invoiceId": "2a1c...",
  "method": "CASH",
  "amount": "500.00",
  "referenceNo": null
}
```

`201 Created` (or `200` with the original on idempotent replay):

```json
{
  "id": "b91e...",
  "paymentNo": "PAY-2026-000123",
  "branchId": "8f0c...",
  "method": "CASH",
  "amount": "500.00",
  "currency": "PHP",
  "status": "POSTED",
  "receivedAt": "2026-11-28T02:15:00Z",
  "allocation": { "invoiceId": "2a1c...", "amount": "500.00" },
  "invoiceBalance": { "before": "1500.00", "after": "1000.00" }
}
```

### 4.2 Conflict on a held slot

`POST /api/v1/appointments` for an occupied slot returns `409`:

```json
{
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "The selected slot is no longer available.",
    "requestId": "req_01H..."
  }
}
```

### 4.3 Validation error

`400`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "fields": [{ "path": "startAt", "code": "INVALID_DATETIME" }],
    "requestId": "req_01H..."
  }
}
```

---

## 5. Security and abuse controls

- Auth endpoints rate-limited per IP and account; lockout with backoff.
- All state-changing endpoints CSRF-protected.
- Permission and branch checks on every request; object-level authorization to prevent
  IDOR.
- Response serializers whitelist fields; no mass assignment.
- Upload endpoints enforce type/size, store outside web root, randomized names, and
  serve via authenticated download with `Content-Disposition: attachment`.
- Pagination/filter allow-lists prevent expensive or unauthorized queries.
- OpenAPI documents declare security requirements per operation.

---

## 6. Versioning and compatibility

- `/api/v1` is stable for Release 1.0.
- Additive changes preferred; breaking changes require a new version and an ADR.
- Deprecations announced in the OpenAPI spec and changelog.
- Web and API share `packages/validation`; contract changes update both in one PR.
