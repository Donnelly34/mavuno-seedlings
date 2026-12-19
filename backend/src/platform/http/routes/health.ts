import type { FastifyInstance } from 'fastify';

export interface HealthDependencies {
  /** Returns true when the database answers a trivial query. */
  checkDatabase: () => Promise<boolean>;
}

/**
 * Liveness reports that the process is running.
 * Readiness additionally reports whether the database is reachable.
 * Neither response exposes configuration, versions or infrastructure details.
 */
export async function healthRoutes(
  app: FastifyInstance,
  deps: HealthDependencies
): Promise<void> {
  app.get('/live', async () => ({ status: 'ok' }));

  app.get('/ready', async (_request, reply) => {
    let databaseReady = false;

    try {
      databaseReady = await deps.checkDatabase();
    } catch {
      databaseReady = false;
    }

    if (!databaseReady) {
      return reply.status(503).send({
        status: 'unavailable',
        checks: { database: 'down' },
      });
    }

    return { status: 'ok', checks: { database: 'up' } };
  });
}
