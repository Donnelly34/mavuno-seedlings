import test from 'node:test';
import assert from 'node:assert/strict';

import { buildServer } from '../../src/platform/http/server.js';
import { setTestEnv } from '../helpers/env.js';

test('liveness returns ok', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/health/live' });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { status: 'ok' });
});

test('readiness reports the database as up', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/health/ready' });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    status: 'ok',
    checks: { database: 'up' },
  });
});

test('readiness reports the database as down', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => false,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/health/ready' });

  assert.equal(response.statusCode, 503);
  assert.deepEqual(response.json(), {
    status: 'unavailable',
    checks: { database: 'down' },
  });
});

test('readiness handles a throwing database probe', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => {
      throw new Error('connection refused');
    },
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/health/ready' });

  assert.equal(response.statusCode, 503);
  assert.ok(!response.body.includes('connection refused'));
});
