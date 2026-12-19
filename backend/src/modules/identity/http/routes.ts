import { randomUUID } from 'node:crypto';

import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';

import {
  readCookie,
  serializeCookie,
} from '../../../platform/auth/cookies.js';
import {
  ADMIN_CSRF_COOKIE,
  requireCsrf,
} from '../../../platform/auth/csrf.js';
import type { Actor } from '../../../shared/policies/authorization.js';
import type { AdminAuthService } from '../application/admin-auth-service.js';

export const ADMIN_SESSION_COOKIE = 'mavuno_admin_session';

const LOGIN_WINDOW_MS = 15 * 60_000;
const LOGIN_MAX_ATTEMPTS = 5;

// SECURITY: process-local login limiter. The Map lives in this Node process
// only: counters are lost on restart and are not shared between instances or
// serverless invocations, so N instances allow roughly N times the attempts.
// It is a first line of defence for a single-instance deployment, not a
// distributed rate limiter. Replace it with a shared store (e.g. Redis) or an
// edge/gateway limiter before scaling horizontally.
const attempts = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailures(key: string): void {
  attempts.delete(key);
}

const loginBodySchema = z
  .object({
    email: z.string().trim().min(3).max(254),
    password: z.string().min(1).max(1024),
  })
  .strict();

export interface IdentityRoutesOptions {
  auth: AdminAuthService;
  secureCookies: boolean;
}

export async function identityRoutes(
  app: FastifyInstance,
  options: IdentityRoutesOptions
): Promise<void> {
  const { auth, secureCookies } = options;

  app.post('/admin/auth/login', async (request, reply) => {
    const body = loginBodySchema.parse(request.body);
    const key = `${request.ip}:${body.email.toLowerCase()}`;
    const limit = rateLimit(key);

    if (!limit.allowed) {
      reply.header('retry-after', String(limit.retryAfterSeconds));
      return reply.status(429).send({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many sign-in attempts. Try again later.',
        },
      });
    }

    const result = await auth.login({
      email: body.email,
      password: body.password,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'] ?? null,
    });

    if (!result.ok) {
      recordFailure(key);

      if (result.reason === 'NOT_CONFIGURED') {
        return reply.status(503).send({
          error: {
            code: 'ADMIN_AUTH_NOT_CONFIGURED',
            message: 'Administrator sign-in is not configured yet.',
          },
        });
      }

      return reply.status(401).send({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email or password is incorrect.',
        },
      });
    }

    clearFailures(key);

    const csrfToken = randomUUID();
    const maxAge = Math.max(
      1,
      Math.floor((result.expiresAt.getTime() - Date.now()) / 1000)
    );

    reply.header('set-cookie', [
      serializeCookie(ADMIN_SESSION_COOKIE, result.token, {
        maxAgeSeconds: maxAge,
        httpOnly: true,
        secure: secureCookies,
      }),
      serializeCookie(ADMIN_CSRF_COOKIE, csrfToken, {
        maxAgeSeconds: maxAge,
        secure: secureCookies,
      }),
    ]);

    return {
      data: { email: result.email, csrfToken, expiresAt: result.expiresAt },
    };
  });

  app.get('/admin/auth/session', async (request, reply) => {
    const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
    const session = await auth.authenticate(token);

    if (!session) {
      return reply.status(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Sign-in required.' },
      });
    }

    return { data: session };
  });

  app.post('/admin/auth/logout', async (request, reply) => {
    requireCsrf(request);

    const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
    const session = await auth.authenticate(token);

    if (!session) {
      return reply.status(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Sign-in required.' },
      });
    }

    await auth.logout(token);

    reply.header('set-cookie', [
      serializeCookie(ADMIN_SESSION_COOKIE, '', { clear: true, httpOnly: true, secure: secureCookies }),
      serializeCookie(ADMIN_CSRF_COOKIE, '', { clear: true, secure: secureCookies }),
    ]);

    return reply.status(204).send();
  });
}

/** Resolves the owner actor for module authorization without trusting headers. */
export function createAdminActorResolver(auth: AdminAuthService) {
  return async (request: FastifyRequest): Promise<Actor> => {
    const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
    const session = await auth.authenticate(token);

    return session
      ? { type: 'admin', id: session.email }
      : { type: 'guest', id: null };
  };
}
