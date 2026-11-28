# @adcms/database

Prisma tooling foundation for ADCMS.

## Stage 1A status

- The package, Prisma CLI and schema file exist.
- **No business models** (patient, branch, dentist, appointment, payment, HMO) are defined.
- **No migrations are created or executed.**
- No database connection is required by the workspace.

## Commands

```bash
# Validate the (currently model-free) Prisma schema. Requires a syntactically
# valid DATABASE_URL because Prisma validates the datasource block.
DATABASE_URL=postgresql://localhost:5432/adcms pnpm --filter @adcms/database prisma:validate

# Format the schema.
pnpm --filter @adcms/database prisma:format
```

The actual database foundation is Stage 2A per
`docs/development/IMPLEMENTATION-PLAN.md`.
