import type { FastifyRequest } from 'fastify';

import { ForbiddenError } from '../http/errors.js';
import { readCookie } from './cookies.js';
import { safeEqual } from './session-token.js';

export const ADMIN_CSRF_COOKIE = 'mavuno_admin_csrf';
export const ADMIN_CSRF_HEADER = 'x-csrf-token';

/**
 * Double-submit CSRF check for cookie-authenticated administrative requests.
 * The token is issued at login in a non-HttpOnly cookie and must be echoed in
 * the request header. SameSite=Strict provides an additional layer.
 *
 * SECURITY: the token is intentionally readable by JavaScript (the admin SPA
 * must echo it), so it is not a secret from the user. Double submit only works
 * while a cross-site attacker cannot read the cookie or set the header. Any
 * XSS in the admin origin defeats CSRF protection entirely; keep the admin
 * surface small and escape output. The session cookie itself stays HttpOnly.
 */
export function isValidCsrf(request: FastifyRequest): boolean {
  const cookie = readCookie(request.headers.cookie, ADMIN_CSRF_COOKIE);
  const header = request.headers[ADMIN_CSRF_HEADER];

  return (
    typeof cookie === 'string' &&
    typeof header === 'string' &&
    cookie.length > 0 &&
    safeEqual(cookie, header)
  );
}

export function requireCsrf(request: FastifyRequest): void {
  if (!isValidCsrf(request)) {
    throw new ForbiddenError('Invalid request token.');
  }
}
