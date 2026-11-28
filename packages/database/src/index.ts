/**
 * Database package foundation.
 *
 * Prisma client generation and models are intentionally deferred to Stage 2A.
 * This package currently exposes only non-sensitive metadata so workspace
 * imports can be verified without connecting to a database.
 */
export const DATABASE_PACKAGE = '@adcms/database' as const;
export const PRISMA_SCHEMA_PATH = 'packages/database/prisma/schema.prisma' as const;
export const DATABASE_FOUNDATION_STAGE = 'Stage 2A' as const;
