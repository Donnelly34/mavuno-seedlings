# Drizzle Migrations

This directory holds the generated SQL migrations for the Catalogue and
Identity schemas (five migrations, `0000`–`0004`). `meta/_journal.json` is the
authoritative order. Never edit or reorder an applied migration.

## Workflow

1. Add tables to `src/db/schema.ts` (or per-module schema files re-exported
   there).
2. Run `npm run db:generate` to produce a reviewed SQL migration here.
3. Review the generated SQL, including destructive statements and constraints
   that Drizzle Kit may not express.
4. Test the migration against a disposable PostgreSQL database.
5. Apply with `npm run db:migrate` as a deployment step, never at application
   startup.

## Rules

- Forward-only in production; write and review a down path when practical.
- Expand/contract for breaking changes.
- Never edit an applied migration.
- Never import unverified catalogue stock as opening inventory.
- Back up before migrating.
- Migrations are not business decisions: unresolved policies must not be
  encoded here.

Integration tests use `backend/tests/fixtures/migrations` to prove the runner
without creating a production schema.
