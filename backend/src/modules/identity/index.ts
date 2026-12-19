import type { FastifyInstance } from 'fastify';

import type { Env } from '../../config/env.js';
import type { Database } from '../../platform/db/client.js';
import {
  DenyAllAuthorizationPolicy,
  OwnerAuthorizationPolicy,
  type AuthorizationPolicy,
} from '../../shared/policies/authorization.js';
import {
  AdminAuthService,
  type AdminCredentials,
} from './application/admin-auth-service.js';
import { AdminSessionRepository } from './infrastructure/admin-session-repository.js';
import {
  createAdminActorResolver,
  identityRoutes,
} from './http/routes.js';

export interface RegisterIdentityOptions {
  db: Database;
  env: Env;
}

export interface IdentityModule {
  auth: AdminAuthService;
  authorization: AuthorizationPolicy;
  resolveActor: ReturnType<typeof createAdminActorResolver>;
}

/**
 * Registers owner authentication and returns the authorization policy and
 * actor resolver consumed by administrative modules.
 *
 * If credentials are absent, authentication returns 503 and every
 * administrative action is denied. There is no default password.
 */
export async function registerIdentity(
  app: FastifyInstance,
  options: RegisterIdentityOptions
): Promise<IdentityModule> {
  const repository = new AdminSessionRepository(options.db);

  const credentials: AdminCredentials | null =
    options.env.ADMIN_EMAIL && options.env.ADMIN_PASSWORD_HASH
      ? {
          email: options.env.ADMIN_EMAIL,
          passwordHash: options.env.ADMIN_PASSWORD_HASH,
          sessionTtlMinutes: options.env.ADMIN_SESSION_TTL_MINUTES,
        }
      : null;

  const auth = new AdminAuthService(repository, credentials);

  const authorization: AuthorizationPolicy = credentials
    ? new OwnerAuthorizationPolicy(credentials.email)
    : new DenyAllAuthorizationPolicy();

  const resolveActor = createAdminActorResolver(auth);
  const secureCookies =
    options.env.ADMIN_COOKIE_SECURE ?? options.env.NODE_ENV === 'production';

  await app.register(
    async (instance) => {
      await identityRoutes(instance, { auth, secureCookies });
    },
    { prefix: '/api/v1' }
  );

  return { auth, authorization, resolveActor };
}

export { AdminAuthService } from './application/admin-auth-service.js';
export { AdminSessionRepository } from './infrastructure/admin-session-repository.js';
