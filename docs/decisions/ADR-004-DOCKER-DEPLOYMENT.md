# ADR-004: Docker Compose Deployment on a Linux VM

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../deployment/DOCKER-ARCHITECTURE.md`, `../deployment/DEPLOYMENT-GUIDE.md`, ADR-001, NFR-016/017/018

## Context

The clinic needs a reproducible, maintainable deployment with a small operational
footprint. Options: bare-metal services, Docker Compose, Kubernetes, managed PaaS.

## Decision

Deploy with **Docker and Docker Compose** on a single **Ubuntu Server 24.04 LTS** VM.
Containers: web, api, worker, db, redis, one-shot migrate, optional proxy, backup.
Separate Compose files for development, testing, staging and production. Only the
reverse proxy is internet-facing; DB/Redis are internal; data is on persistent volumes.

## Rationale

- Reproducible builds and environments.
- Isolation of services without Kubernetes complexity.
- Straightforward backups, upgrades and rollback using versioned images.
- Fits the clinic's scale and budget.

## Consequences

Positive:

- Repeatable deployments and parity across environments.
- Simple resource management and health checks.

Negative / mitigations:

- Single VM is a single point of failure → backups, DR plan, and potential future
  standby.
- Docker operations require discipline → documented runbooks, non-root containers,
  resource limits.
- Not auto-scaling → monitor; revisit with an ADR if needed.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| Kubernetes | Operational overhead disproportionate to scale |
| Bare metal | Poor reproducibility and isolation |
| Managed PaaS | Less control, potential data residency/cost issues; revisit later |

## Compliance

- NFR-016/017/018, NFR-024/025/027.
- ADR-005 governs image publication and deployment.
