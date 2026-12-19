import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    // Local default only; never a production credential.
    url:
      process.env.DATABASE_URL ??
      'postgres://postgres:postgres@localhost:5432/mavuno_dev',
  },
  strict: true,
  verbose: true,
});
