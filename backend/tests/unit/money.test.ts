import test from 'node:test';
import assert from 'node:assert/strict';

import {
  addMoney,
  formatKes,
  InvalidMoneyError,
  kes,
  parseProviderAmountToMinor,
  toStkWholeShillings,
} from '../../src/shared/money.js';

test('creates valid KES money', () => {
  assert.deepEqual(kes(125_000), { amountMinor: 125_000, currency: 'KES' });
});

test('rejects negative, fractional or unsafe minor units', () => {
  assert.throws(() => kes(-1), InvalidMoneyError);
  assert.throws(() => kes(1.5), InvalidMoneyError);
  assert.throws(() => kes(Number.MAX_SAFE_INTEGER + 1), InvalidMoneyError);
});

test('adds money of the same currency', () => {
  assert.equal(addMoney(kes(150), kes(250)).amountMinor, 400);
});

test('parses provider decimals exactly into cents', () => {
  assert.equal(parseProviderAmountToMinor('1250'), 125_000);
  assert.equal(parseProviderAmountToMinor('1250.5'), 125_050);
  assert.equal(parseProviderAmountToMinor('1250.50'), 125_050);
  assert.equal(parseProviderAmountToMinor('0.05'), 5);
});

test('rejects malformed or over-precise provider amounts', () => {
  for (const value of ['', 'abc', '-1', '1.234', '1,000', '1e3']) {
    assert.throws(() => parseProviderAmountToMinor(value), InvalidMoneyError, value);
  }
});

test('converts whole shillings for STK and rejects fractional KES', () => {
  assert.equal(toStkWholeShillings(kes(125_000)), 1250);
  assert.throws(() => toStkWholeShillings(kes(125_050)), InvalidMoneyError);
});

test('formats KES deterministically', () => {
  assert.equal(formatKes(kes(125_000)), 'KES 1,250');
  assert.equal(formatKes(kes(125_050)), 'KES 1,250.50');
});
