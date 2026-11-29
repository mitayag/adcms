import { defineConfig, env } from 'prisma/config';

/**
 * Prisma 7 configuration. Connection URLs are supplied at runtime from the
 * environment and are never committed. SHADOW_DATABASE_URL is optional and used
 * only for migration diff/drift tests; production deploy does not require it.
 */
const shadowDatabaseUrl = process.env.SHADOW_DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
    ...(shadowDatabaseUrl ? { shadowDatabaseUrl } : {}),
  },
  migrations: { path: 'prisma/migrations' },
});
