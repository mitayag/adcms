/**
 * Database package entry point.
 *
 * The generated Prisma client is the persistence boundary used by Stage 2B+
 * services. It is exported here rather than imported directly by applications,
 * keeping the client version and generated engine aligned with the schema.
 */
export { Prisma, PrismaClient } from '@prisma/client';

export const DATABASE_PACKAGE = '@adcms/database' as const;
export const PRISMA_SCHEMA_PATH = 'packages/database/prisma/schema.prisma' as const;
export const DATABASE_FOUNDATION_STAGE = 'Stage 2A' as const;
