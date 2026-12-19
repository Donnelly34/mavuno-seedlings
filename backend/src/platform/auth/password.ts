import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

/**
 * Password hashing for the owner administrator account.
 * scrypt is provided by Node; no external dependency is required.
 *
 * Format: scrypt$N$r$p$<salt base64>$<hash base64>
 */
// SECURITY: scrypt cost parameters. N=32768 (~32 MiB of memory at r=8) is
// deliberately expensive for an attacker and is paid once per login. The
// parameters are embedded in every hash, so they can be raised later without
// invalidating existing hashes; verifyPassword reads them from the encoded
// value rather than these constants. maxmem must stay above 128*N*r bytes.
const N = 32_768;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;

function derive(
  password: string,
  salt: Buffer,
  keyLength: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password,
      salt,
      keyLength,
      { N, r: R, p: P, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      }
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < 15) {
    throw new Error('Administrator passwords must be at least 15 characters.');
  }

  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);

  return [
    'scrypt',
    N,
    R,
    P,
    salt.toString('base64'),
    key.toString('base64'),
  ].join('$');
}

export async function verifyPassword(
  password: string,
  encoded: string
): Promise<boolean> {
  try {
    const parts = encoded.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

    const n = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const salt = Buffer.from(parts[4] ?? '', 'base64');
    const expected = Buffer.from(parts[5] ?? '', 'base64');

    if (
      !Number.isInteger(n) ||
      !Number.isInteger(r) ||
      !Number.isInteger(p) ||
      salt.length === 0 ||
      expected.length === 0
    ) {
      return false;
    }

    const actual = await new Promise<Buffer>((resolve, reject) => {
      scryptCallback(password, salt, expected.length, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (err, key) => {
        if (err) reject(err);
        else resolve(key);
      });
    });

    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  } catch {
    return false;
  }
}
