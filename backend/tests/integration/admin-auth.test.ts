import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { getEnv, resetEnvCache } from '../../src/config/env.js';
import { hashPassword } from '../../src/platform/auth/password.js';
import { createDatabase } from '../../src/platform/db/client.js';
import { runMigrations } from '../../src/platform/db/migrate.js';
import { closePool, getPool } from '../../src/platform/db/pool.js';
import { buildServer } from '../../src/platform/http/server.js';
import { registerCatalogue } from '../../src/modules/catalogue/index.js';
import { registerIdentity } from '../../src/modules/identity/index.js';
import { requireDestructiveTestDatabase } from '../helpers/test-database.js';

const testUrl = process.env.TEST_DATABASE_URL;
const OWNER_EMAIL = 'owner@example.com';
const OWNER_PASSWORD = 'a-very-long-owner-password';

test('owner authentication protects catalogue administration', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  process.env.ADMIN_EMAIL = OWNER_EMAIL;
  process.env.ADMIN_PASSWORD_HASH = await hashPassword(OWNER_PASSWORD);
  process.env.ADMIN_SESSION_TTL_MINUTES = '60';
  resetEnvCache();

  const pool = getPool();
  const db = createDatabase();

  await requireDestructiveTestDatabase(pool);
  await runMigrations(
    pool,
    fileURLToPath(new URL('../../drizzle', import.meta.url))
  );
  await pool.query('TRUNCATE admin_sessions');
  await pool.query(
    `INSERT INTO categories (id, label) VALUES ('admin-test-cat', 'Admin Test')
     ON CONFLICT (id) DO NOTHING`
  );
  await pool.query(
    `INSERT INTO products (id, slug, name, category_id, botanical_name, description)
     VALUES ('admin-test-1', 'admin-test-1', 'Admin Test Product', 'admin-test-cat', 'Testus plantus', 'Fixture')
     ON CONFLICT (id) DO NOTHING`
  );

  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
    await pool.query(
      "DELETE FROM catalogue_events WHERE product_id = 'admin-test-1'"
    );
    await pool.query("DELETE FROM products WHERE id = 'admin-test-1'");
    await pool.query("DELETE FROM categories WHERE id = 'admin-test-cat'");
    await closePool();
  });

  const identity = await registerIdentity(app, { db, env: getEnv() });
  await registerCatalogue(app, {
    db,
    authorization: identity.authorization,
    resolveActor: identity.resolveActor,
  });

  // No session: administrative read is denied.
  const anonymous = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/catalogue/products',
  });
  assert.equal(anonymous.statusCode, 403);

  // Invalid credentials.
  const invalid = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: OWNER_EMAIL, password: 'wrong-password' },
  });
  assert.equal(invalid.statusCode, 401);

  // Valid login issues an HttpOnly session cookie and a CSRF token.
  const login = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: OWNER_EMAIL, password: OWNER_PASSWORD },
  });
  assert.equal(login.statusCode, 200);

  const csrf = login.json().data.csrfToken as string;
  assert.ok(csrf);

  const cookies = login.cookies.map((c) => `${c.name}=${c.value}`).join('; ');
  assert.match(cookies, /mavuno_admin_session=/);
  assert.match(cookies, /mavuno_admin_csrf=/);
  const setCookie = login.headers['set-cookie'];
  const setCookieText = Array.isArray(setCookie)
    ? setCookie.join('; ')
    : String(setCookie);
  assert.match(setCookieText, /HttpOnly/);

  const session = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/auth/session',
    headers: { cookie: cookies },
  });
  assert.equal(session.statusCode, 200);
  assert.equal(session.json().data.email, OWNER_EMAIL);

  const adminList = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/catalogue/products',
    headers: { cookie: cookies },
  });
  assert.equal(adminList.statusCode, 200);
  const product = adminList
    .json()
    .data.find((p: { id: string }) => p.id === 'admin-test-1');
  assert.ok(product);

  // Mutation without CSRF is rejected.
  const noCsrf = await app.inject({
    method: 'PATCH',
    url: '/api/v1/admin/catalogue/products/admin-test-1/publication',
    headers: { cookie: cookies },
    payload: { status: 'in_review' },
  });
  assert.equal(noCsrf.statusCode, 403);

  // Mutation with CSRF succeeds and persists.
  const withCsrf = await app.inject({
    method: 'PATCH',
    url: '/api/v1/admin/catalogue/products/admin-test-1/publication',
    headers: { cookie: cookies, 'x-csrf-token': csrf },
    payload: { status: 'in_review' },
  });
  assert.equal(withCsrf.statusCode, 200);
  assert.equal(withCsrf.json().data.publicationStatus, 'in_review');

  // Logout revokes the session.
  const logout = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/logout',
    headers: { cookie: cookies, 'x-csrf-token': csrf },
  });
  assert.equal(logout.statusCode, 204);

  const afterLogout = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/auth/session',
    headers: { cookie: cookies },
  });
  assert.equal(afterLogout.statusCode, 401);

  // Repeated failures for one key are rate limited.
  for (let i = 0; i < 5; i += 1) {
    const attempt = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/auth/login',
      payload: { email: 'rate-limit@example.com', password: 'wrong-password' },
    });
    assert.equal(attempt.statusCode, 401);
  }
  const limited = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: 'rate-limit@example.com', password: 'wrong-password' },
  });
  assert.equal(limited.statusCode, 429);
});
