import { defineConfig, env } from 'prisma/config';

/**
 * Prisma 7 configuration. The connection URL is supplied at runtime from the
 * environment and is never committed. No migrations are created in Stage 1A.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: { url: env('DATABASE_URL') },
  migrations: { path: 'prisma/migrations' },
});
