/**
 * Exact KES money arithmetic.
 *
 * All amounts are integer minor units (cents): 1 KES = 100 minor units.
 * Never use floating-point arithmetic for money.
 *
 * M-Pesa STK requests accept whole shillings only. Callers must convert at
 * the provider boundary with `toStkWholeShillings` and handle its rejection
 * rather than rounding silently.
 */
export interface Money {
  readonly amountMinor: number;
  readonly currency: 'KES';
}

export class InvalidMoneyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMoneyError';
  }
}

export function kes(amountMinor: number): Money {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) {
    throw new InvalidMoneyError(
      'Amount must be a non-negative safe integer in minor units.'
    );
  }
  return { amountMinor, currency: 'KES' };
}

export function addMoney(left: Money, right: Money): Money {
  if (left.currency !== right.currency) {
    throw new InvalidMoneyError('Cannot add different currencies.');
  }
  return kes(left.amountMinor + right.amountMinor);
}

/**
 * Parses a provider decimal string exactly ("1250", "1250.5", "1250.50")
 * into cents without ever converting through a float.
 */
export function parseProviderAmountToMinor(value: string): number {
  const text = String(value).trim();
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text);

  if (!match) {
    throw new InvalidMoneyError(`Unsupported monetary amount: ${text}`);
  }

  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? '').padEnd(2, '0'));

  const minor = whole * 100 + fraction;
  if (!Number.isSafeInteger(minor)) {
    throw new InvalidMoneyError('Amount exceeds the safe integer range.');
  }

  return minor;
}

/** Whole shillings for a Daraja STK request. Rejects fractional KES. */
export function toStkWholeShillings(money: Money): number {
  if (money.amountMinor % 100 !== 0) {
    throw new InvalidMoneyError(
      'M-Pesa STK Push requires whole shillings; fractional KES needs an approved pricing policy.'
    );
  }
  return money.amountMinor / 100;
}

export function formatKes(money: Money): string {
  const whole = Math.trunc(money.amountMinor / 100);
  const cents = money.amountMinor % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return cents === 0
    ? `KES ${grouped}`
    : `KES ${grouped}.${String(cents).padStart(2, '0')}`;
}
