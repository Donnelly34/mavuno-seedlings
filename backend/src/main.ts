import { getEnv } from './config/env.js';
import { registerCatalogue } from './modules/catalogue/index.js';
import { registerIdentity } from './modules/identity/index.js';
import { createDatabase } from './platform/db/client.js';
import { closePool, setPoolErrorHandler } from './platform/db/pool.js';
import { checkDatabase } from './platform/db/health.js';
import { buildServer } from './platform/http/server.js';
import { toLoggableError } from './platform/logging/sanitize.js';

const env = getEnv();
const app = await buildServer({ checkDatabase });

const database = createDatabase();
const identity = await registerIdentity(app, { db: database, env });
await registerCatalogue(app, {
  db: database,
  authorization: identity.authorization,
  resolveActor: identity.resolveActor,
});

setPoolErrorHandler((error) => {
  app.log.error({ error: toLoggableError(error) }, 'postgres pool error');
});

let shuttingDown = false;

/**
 * Bounded shutdown: stop accepting requests, drain, close the pool as a
 * best effort, and terminate. A hung close cannot block the process forever.
 */
async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  app.log.info({ signal }, 'shutting down');

  const httpClose = app
    .close()
    .then(() => 'closed' as const)
    .catch((error: unknown) => {
      app.log.error({ error: toLoggableError(error) }, 'http close failed');
      return 'failed' as const;
    });

  const httpTimeout = new Promise<'timeout'>((resolve) => {
    setTimeout(() => resolve('timeout'), 10_000);
  });

  const outcome = await Promise.race([httpClose, httpTimeout]);

  if (outcome === 'timeout') {
    app.log.warn('http shutdown timed out; closing pool anyway');
  }

  const poolClose = closePool().catch((error: unknown) => {
    app.log.error({ error: toLoggableError(error) }, 'pool close failed');
  });

  const poolTimeout = new Promise<void>((resolve) => {
    setTimeout(resolve, 5_000);
  });

  await Promise.race([poolClose, poolTimeout]);

  app.log.info({ signal, outcome }, 'shutdown complete');
  process.exit(outcome === 'closed' ? 0 : 1);
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

try {
  await app.listen({ host: env.HOST, port: env.PORT });
} catch (error) {
  app.log.error({ error: toLoggableError(error) }, 'failed to start');
  await closePool();
  process.exitCode = 1;
}
