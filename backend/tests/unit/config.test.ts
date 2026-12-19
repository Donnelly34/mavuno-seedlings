import test from 'node:test';
import assert from 'node:assert/strict';

import { parseEnv } from '../../src/config/env.js';

const valid = {
  DATABASE_URL: 'postgres://user:pass@localhost:5432/mavuno',
};

test('applies safe defaults', () => {
  const env = parseEnv(valid);

  assert.equal(env.NODE_ENV, 'development');
  assert.equal(env.HOST, '127.0.0.1');
  assert.equal(env.PORT, 3000);
  assert.equal(env.TRUST_PROXY, 0);
  assert.deepEqual(env.CORS_ORIGINS, ['http://localhost:5173']);
});

test('rejects a missing DATABASE_URL', () => {
  assert.throws(() => parseEnv({}), /DATABASE_URL/);
});

test('rejects a non-PostgreSQL DATABASE_URL', () => {
  assert.throws(
    () => parseEnv({ DATABASE_URL: 'mysql://localhost/db' }),
    /PostgreSQL/
  );
});

test('rejects an invalid PORT', () => {
  assert.throws(() => parseEnv({ ...valid, PORT: 'abc' }), /PORT/);
});

test('parses a CORS origin list', () => {
  const env = parseEnv({
    ...valid,
    CORS_ORIGINS: 'http://localhost:5173, https://shop.example.com',
  });

  assert.deepEqual(env.CORS_ORIGINS, [
    'http://localhost:5173',
    'https://shop.example.com',
  ]);
});
