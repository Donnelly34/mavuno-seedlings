import test from 'node:test';
import assert from 'node:assert/strict';

import { evaluateDestructiveGuard } from '../helpers/test-database.js';

const safe = {
  allowFlag: '1',
  runId: 'run-1',
  expectedDatabase: 'mavuno_test',
  expectedRole: 'mavuno_test',
  actualDatabase: 'mavuno_test',
  actualRole: 'mavuno_test',
  markerRunId: 'run-1',
};

test('allows only the fully matched destructive context', () => {
  assert.deepEqual(evaluateDestructiveGuard(safe), { allowed: true });
});

test('refuses without an explicit opt-in', () => {
  const result = evaluateDestructiveGuard({ ...safe, allowFlag: undefined });
  assert.equal(result.allowed, false);
});

test('refuses when the run ID is missing', () => {
  const result = evaluateDestructiveGuard({ ...safe, runId: undefined });
  assert.equal(result.allowed, false);
});

test('refuses a different database', () => {
  const result = evaluateDestructiveGuard({
    ...safe,
    actualDatabase: 'mavuno_production',
  });
  assert.equal(result.allowed, false);
});

test('refuses a different role', () => {
  const result = evaluateDestructiveGuard({
    ...safe,
    actualRole: 'postgres',
  });
  assert.equal(result.allowed, false);
});

test('refuses a stale environment marker even if the database name contains test', () => {
  const result = evaluateDestructiveGuard({
    ...safe,
    markerRunId: 'previous-run',
  });
  assert.equal(result.allowed, false);
});
