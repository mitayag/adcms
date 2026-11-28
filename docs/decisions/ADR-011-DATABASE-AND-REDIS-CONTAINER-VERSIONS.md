# ADR-011: PostgreSQL and Redis Container Versions

- **Status:** Accepted (Stage 1B)
- **Date:** 2026-11-28
- **Related:** ADR-002 (PostgreSQL), ADR-006/007 (scheduling/financial integrity), `../deployment/DOCKER-ARCHITECTURE.md`

## Context

Stage 1B introduces containerized PostgreSQL and Redis for local, test and
production-like environments. Business tables and migrations are **not** created in
Stage 1B. Versions must be stable, supported, pinned, compatible with Prisma 7 and the
planned BullMQ worker, and free of public port exposure.

## Decision

### PostgreSQL

- Image: **`postgres:17.12-bookworm`**, pinned by digest
  `sha256:1eff563f6c868b9b433566e9f3cf6e5c79fbd3b95bf70ec7277d376cdbfc50d7`.
- Rationale: PostgreSQL 17 is a current stable major line; Prisma 7 supports
  PostgreSQL; the Stage 0 design targets PostgreSQL 16+; 17.12 is a current patch.
- Initialization: `UTF8`, `C.UTF-8` locale, server `timezone=UTC`; `btree_gist`
  extension enabled (required by the approved Stage 4A exclusion-constraint design).
- Persistent named volume; internal network only; no published port.
- Credentials are required by Compose interpolation (no fallback).

### Redis

- Image: **`redis:7.4.12-bookworm`**, pinned by digest
  `sha256:6b645a37f49b0546582468706b32e71a8b7fbb5ba4583d0f9e27a8004716b738`.
- Rationale: Redis 7.4 is a stable, BSD-licensed line; Redis 8 licensing changed and
  is not needed for Stage 1B. BullMQ 6 supports Redis 7.x. Redis 7.4 avoids the
  licensing review that Redis 8 would require.
- Authentication enabled via `REDIS_PASSWORD`; AOF persistence (`appendonly yes`);
  internal network only; no published port.
- Stage 1B does **not** register BullMQ queues or jobs. Connectivity is probed with
  `PING`; job-processing readiness is explicitly false.

## Consequences

Positive:

- Versions pinned by tag and digest; reproducible local stacks.
- No public DB/Redis ports; isolation validated.
- Persistence verified across container restarts using synthetic markers.
- Empty database prepared for Stage 2A without business tables.

Negative / mitigations:

- Database/Redis patch upgrades require updating the pinned digest and re-running
  persistence/scan tests.
- Redis password is passed as a process argument inside the container; access is
  limited to the internal network and the container is not externally reachable. A
  future stage may switch to a config file or secret file mechanism.
- PostgreSQL backup/restore, PITR and disaster recovery remain future work; a persistent
  volume is **not** a backup.

## Alternatives considered

| Alternative | Why not chosen |
| --- | --- |
| PostgreSQL 18 | Newer major; Stage 0 design and Prisma validation used 16+; 17 is sufficient and stable |
| PostgreSQL 16 | Older line; 17.12 is current and compatible |
| Redis 8 | Licensing change and no Stage 1B requirement; requires review |
| Valkey | BullMQ-compatible but the approved architecture specifies Redis |
| No Redis auth | Unnecessary risk even on an internal network |
