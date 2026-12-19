/** Minimal cookie parsing/serialization (no external dependency). */

export function parseCookies(
  header: string | undefined
): Record<string, string> {
  if (!header) return {};

  return header.split(';').reduce<Record<string, string>>((cookies, part) => {
    const separator = part.indexOf('=');
    if (separator < 0) return cookies;

    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();

    if (name) {
      let decoded = value;
      try {
        decoded = decodeURIComponent(value);
      } catch {
        // Keep the raw value for malformed cookies.
      }
      cookies[name] = decoded;
    }

    return cookies;
  }, {});
}

export function readCookie(
  header: string | undefined,
  name: string
): string | undefined {
  return parseCookies(header)[name];
}

export interface CookieOptions {
  maxAgeSeconds?: number;
  httpOnly?: boolean;
  secure?: boolean;
  clear?: boolean;
}

export function serializeCookie(
  name: string,
  value: string,
  options: CookieOptions = {}
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'SameSite=Strict',
  ];

  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  if (options.clear) parts.push('Max-Age=0');
  else if (options.maxAgeSeconds !== undefined) {
    parts.push(`Max-Age=${options.maxAgeSeconds}`);
  }

  return parts.join('; ');
}
