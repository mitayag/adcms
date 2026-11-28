# ADR-001: Modular Monolith Architecture

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Deciders:** Project owner, Architect
- **Related:** `../architecture/SYSTEM-ARCHITECTURE.md`, `../architecture/SDD.md`, ADR-002, ADR-004

## Context

ADCMS is a greenfield clinic system for a single organization with multiple branches
and a modest, well-understood domain (patients, appointments, billing, HMO). The
initial deployment is a single Linux VM with Docker Compose. The team must deliver
incrementally with strong consistency for scheduling and financial operations.

Candidate styles: microservices, serverless, modular monolith.

## Decision

Adopt a **modular monolith**: one Next.js web app, one NestJS API with isolated domain
modules, one worker, one PostgreSQL database, one Redis. Modules communicate through
in-process public service interfaces and a small set of domain events/jobs. No
microservices, Kubernetes, event bus, or second database in Release 1.0.

## Rationale

- **Transactional integrity:** scheduling and financial invariants are simplest and
  safest within a single ACID database and service boundary.
- **Operational simplicity:** one VM, one Compose stack, low overhead for a small
  clinic.
- **Delivery speed:** fewer distributed concerns (network failures, eventual
  consistency, service discovery).
- **Clear boundaries:** modules can still be extracted later if scale demands, using
  the same interfaces.

## Consequences

Positive:

- Strong consistency for appointments and payments.
- Simple deployment, backups and debugging.
- Lower cognitive and operational cost.

Negative / mitigations:

- Risk of a tangled monolith → enforce module boundaries, layering, code review,
  dependency direction, and no cross-module repository access.
- Vertical scaling limits → monitor; evaluate extraction or larger VM with an ADR.
- Deployments are whole-app → acceptable at clinic scale; can split later.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| Microservices | Premature complexity, distributed transactions, higher ops cost |
| Serverless | Cold starts, stateful DB/jobs complexity, less control |
| Separate services per module | No current scaling/team need; would weaken transactional integrity |

## Compliance

- AGENTS.md §3 architecture conventions.
- NFR-016/017 (Docker/Compose) and NFR-013/014 (integrity) are easier to satisfy here.
- Any move to services requires a superseding ADR and owner approval.
