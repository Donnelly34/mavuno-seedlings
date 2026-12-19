import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DenyAllAuthorizationPolicy,
  DenyAllRefundPolicy,
  DisabledBackorderPolicy,
  UnconfiguredCartMergePolicy,
  UnconfiguredDeliveryPricingPolicy,
  UnconfiguredPaymentAcceptancePolicy,
} from '../../src/shared/policies/index.js';
import { PolicyNotConfiguredError } from '../../src/shared/policies/policy-error.js';

test('payment acceptance fails closed until BD-26 is approved', () => {
  const policy = new UnconfiguredPaymentAcceptancePolicy();

  assert.throws(
    () =>
      policy.evaluate({
        requestedAmountMinor: 10000,
        providerOutcome: 'success',
        callbackAmountMinor: 10000,
        providerReceipt: 'TEST',
        queryOutcome: 'success',
        statementReconciled: false,
      }),
    PolicyNotConfiguredError
  );
});

test('delivery is unserviceable until zones and rates are approved', () => {
  const policy = new UnconfiguredDeliveryPricingPolicy();

  assert.equal(policy.resolveZone('Nairobi'), null);
  assert.throws(
    () => policy.calculate([], { code: 'none', name: 'None' }),
    PolicyNotConfiguredError
  );
});

test('backorders are disabled by default', () => {
  assert.deepEqual(new DisabledBackorderPolicy().forProduct('av-001'), {
    allowed: false,
    limit: 0,
  });
});

test('cart merge refuses to guess a policy', () => {
  assert.throws(
    () => new UnconfiguredCartMergePolicy().merge([], []),
    PolicyNotConfiguredError
  );
});

test('refunds are denied by default', () => {
  assert.equal(
    new DenyAllRefundPolicy().canRefund({
      orderId: 'order-1',
      paymentId: 'payment-1',
      amountMinor: 100,
      reason: 'test',
    }),
    false
  );
});

test('authorization denies by default', () => {
  assert.equal(
    new DenyAllAuthorizationPolicy().can(
      { type: 'admin', id: 'admin-1' },
      'orders:write'
    ),
    false
  );
});
