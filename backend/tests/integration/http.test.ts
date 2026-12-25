import test from 'node:test';
import assert from 'node:assert/strict';

import { buildServer } from '../../src/platform/http/server.js';
import { ValidationError } from '../../src/platform/http/errors.js';
import { setTestEnv } from '../helpers/env.js';

test('unknown routes return an RFC 9457 problem with a request ID', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/does-not-exist' });

  assert.equal(response.statusCode, 404);
  assert.match(response.headers['content-type'] ?? '', /application\/problem\+json/);
  assert.ok(response.headers['x-request-id']);

  const body = response.json();
  assert.equal(body.code, 'NOT_FOUND');
  assert.equal(body.status, 404);
  assert.equal(body.instance, '/does-not-exist');
  assert.equal(body.requestId, response.headers['x-request-id']);
});

test('CORS allows configured origins and omits headers for others', async (t) => {
  setTestEnv({ CORS_ORIGINS: 'http://localhost:5173' });
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const allowed = await app.inject({
    method: 'GET',
    url: '/health/live',
    headers: { origin: 'http://localhost:5173' },
  });
  assert.equal(
    allowed.headers['access-control-allow-origin'],
    'http://localhost:5173'
  );

  const denied = await app.inject({
    method: 'GET',
    url: '/health/live',
    headers: { origin: 'https://evil.example' },
  });
  assert.equal(denied.headers['access-control-allow-origin'], undefined);

  // Regression: the admin SPA saves catalogue changes with PATCH. A missing
  // method in the preflight response blocks every save in the browser.
  const preflight = await app.inject({
    method: 'OPTIONS',
    url: '/api/v1/admin/catalogue/products/av-001',
    headers: {
      origin: 'http://localhost:5173',
      'access-control-request-method': 'PATCH',
      'access-control-request-headers': 'content-type,x-csrf-token',
    },
  });
  assert.equal(preflight.statusCode, 204);
  assert.match(
    preflight.headers['access-control-allow-methods'] ?? '',
    /PATCH/
  );
});

test('application validation errors become 422 problems', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  app.get('/test/validation', async () => {
    throw new ValidationError('Invalid payload.', [
      { field: 'name', code: 'INVALID', message: 'Required.' },
    ]);
  });

  const response = await app.inject({ method: 'GET', url: '/test/validation' });

  assert.equal(response.statusCode, 422);
  const body = response.json();
  assert.equal(body.code, 'VALIDATION_ERROR');
  assert.equal(body.errors[0].field, 'name');
});

test('unexpected errors are generic and do not leak messages', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  app.get('/test/unknown', async () => {
    throw new Error('password=super-secret');
  });

  const response = await app.inject({ method: 'GET', url: '/test/unknown' });

  assert.equal(response.statusCode, 500);
  const body = response.json();
  assert.equal(body.code, 'INTERNAL_ERROR');
  assert.ok(!response.body.includes('super-secret'));
});

test('security headers are applied', async (t) => {
  setTestEnv();
  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  const response = await app.inject({ method: 'GET', url: '/health/live' });

  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.ok(response.headers['x-request-id']);
});
