import test from 'node:test';
import assert from 'node:assert/strict';

import { buildServer } from '../../src/platform/http/server.js';
import { setTestEnv } from '../helpers/env.js';
import { REDACT_PATHS } from '../../src/platform/logging/logger.js';

test('all sensitive field families have a redaction path', () => {
  const paths: readonly string[] = REDACT_PATHS;
  const required = [
    'req.headers.authorization',
    'req.headers.cookie',
    'req.body',
    'password',
    'token',
    'sessionToken',
    'csrfToken',
    'guestToken',
    'paymentReference',
    'checkoutRequestId',
    'mpesaReceipt',
    'phone',
    'email',
    'address',
  ];

  for (const path of required) {
    assert.ok(paths.includes(path), `missing redaction path: ${path}`);
  }
});

test('serialized log output redacts nested and unexpected fields', async () => {
  setTestEnv();

  const lines: string[] = [];
  const stream = {
    write(line: string) {
      lines.push(line);
    },
  };

  const app = await buildServer({
    checkDatabase: async () => true,
    logger: {
      level: 'info',
      redact: { paths: [...REDACT_PATHS], censor: '[REDACTED]' },
      stream,
    },
  });

  try {
    app.log.info(
      {
        password: 'super-secret',
        nested: {
          token: 'abc123',
          email: 'person@example.com',
          address: '1 Main Street',
          checkoutRequestId: 'ws_CO_secret',
        },
        req: {
          headers: {
            authorization: 'Bearer leak-me',
            cookie: 'session=leak-me-too',
          },
        },
      },
      'redaction probe'
    );
  } finally {
    await app.close();
  }

  const output = lines.join('');
  assert.ok(output.includes('[REDACTED]'), `no redaction marker: ${output}`);

  for (const secret of [
    'super-secret',
    'abc123',
    'person@example.com',
    '1 Main Street',
    'ws_CO_secret',
    'Bearer leak-me',
    'leak-me-too',
  ]) {
    assert.ok(!output.includes(secret), `leaked ${secret}: ${output}`);
  }
});
