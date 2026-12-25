import { randomUUID } from 'node:crypto';

import Fastify, {
  type FastifyInstance,
  type FastifyServerOptions,
} from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';

import { getEnv } from '../../config/env.js';
import { createLoggerOptions } from '../logging/logger.js';
import { registerErrorHandler } from './error-handler.js';
import { healthRoutes, type HealthDependencies } from './routes/health.js';

export interface BuildServerOptions extends HealthDependencies {
  /** Override for tests (false) or a custom logger instance. */
  logger?: FastifyServerOptions['logger'];
}

/**
 * Builds the HTTP application without listening.
 * Tests use app.inject(); main.ts owns the listener.
 */
export async function buildServer(
  options: BuildServerOptions
): Promise<FastifyInstance> {
  const env = getEnv();

  const app = Fastify({
    logger: options.logger ?? createLoggerOptions(env.LOG_LEVEL),
    // proxy-addr equivalent of "trust N hops"; 0 disables X-Forwarded-For.
    trustProxy:
      env.TRUST_PROXY > 0
        ? (_address: string, hop: number) => hop < env.TRUST_PROXY
        : false,
    genReqId: () => randomUUID(),
    requestIdHeader: false,
  });

  app.addHook('onRequest', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });

  await app.register(helmet);
  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || env.CORS_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
    // Explicit allow-list: the admin SPA updates catalogue products and
    // publication with PATCH. Do not rely on library defaults here.
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'OPTIONS'],
    // Allow the SPA to read operational metadata on cross-origin responses.
    exposedHeaders: ['retry-after', 'x-request-id'],
  });

  registerErrorHandler(app);

  await app.register(
    async (instance) => {
      await healthRoutes(instance, options);
    },
    { prefix: '/health' }
  );

  return app;
}
