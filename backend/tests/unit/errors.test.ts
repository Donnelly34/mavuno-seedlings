import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

import { toProblem } from '../../src/platform/http/error-handler.js';
import {
  NotFoundError,
  ValidationError,
} from '../../src/platform/http/errors.js';
import { PolicyNotConfiguredError } from '../../src/shared/policies/policy-error.js';

const request = { url: '/api/v1/resource', id: 'req-test-1' };

test('maps an application error to problem details', () => {
  const { statusCode, body } = toProblem(
    new NotFoundError('Product missing.'),
    request
  );

  assert.equal(statusCode, 404);
  assert.equal(body.code, 'NOT_FOUND');
  assert.equal(body.title, 'Not found');
  assert.equal(body.detail, 'Product missing.');
  assert.equal(body.instance, '/api/v1/resource');
  assert.equal(body.requestId, 'req-test-1');
  assert.equal(body.type, 'urn:mavuno:problem:not-found');
});

test('maps field validation errors', () => {
  const { statusCode, body } = toProblem(
    new ValidationError('Invalid order.', [
      { field: 'lines[0].quantity', code: 'INVALID', message: 'Must be 1-1000.' },
    ]),
    request
  );

  assert.equal(statusCode, 422);
  assert.equal(body.errors?.[0]?.field, 'lines[0].quantity');
});

test('maps a ZodError without leaking internals', () => {
  const parsed = z.object({ age: z.number() }).safeParse({ age: 'x' });
  assert.equal(parsed.success, false);

  if (!parsed.success) {
    const { statusCode, body } = toProblem(parsed.error, request);
    assert.equal(statusCode, 422);
    assert.equal(body.code, 'VALIDATION_ERROR');
    assert.equal(body.errors?.[0]?.field, 'age');
  }
});

test('maps an unconfigured policy to a generic 503', () => {
  const { statusCode, body } = toProblem(
    new PolicyNotConfiguredError('Payment acceptance', 'BD-26'),
    request
  );

  assert.equal(statusCode, 503);
  assert.equal(body.code, 'POLICY_NOT_CONFIGURED');
  assert.ok(!body.detail.includes('BD-26'));
});

test('never exposes the message of an unknown error', () => {
  const { statusCode, body } = toProblem(
    new Error('connection failed password=secret'),
    request
  );

  assert.equal(statusCode, 500);
  assert.equal(body.code, 'INTERNAL_ERROR');
  assert.ok(!body.detail.includes('secret'));
  assert.ok(!body.title.includes('secret'));
});
