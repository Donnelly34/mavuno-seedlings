import type { FastifyInstance } from 'fastify';

import type { Database } from '../../platform/db/client.js';
import {
  DenyAllAuthorizationPolicy,
  type AuthorizationPolicy,
} from '../../shared/policies/authorization.js';
import { CatalogueService } from './application/catalogue-service.js';
import {
  catalogueRoutes,
  type ActorResolver,
} from './http/routes.js';
import { DrizzleCatalogueRepository } from './infrastructure/catalogue-repository.js';

export interface CatalogueModuleOptions {
  db: Database;
  authorization?: AuthorizationPolicy;
}

export interface CatalogueModule {
  /**
   * The only public capability. The repository is intentionally NOT exposed:
   * external modules must not be able to query drafts or bypass application
   * invariants by importing persistence directly.
   */
  service: CatalogueService;
}

export function createCatalogueModule(
  options: CatalogueModuleOptions
): CatalogueModule {
  const repository = new DrizzleCatalogueRepository(options.db);
  const service = new CatalogueService({
    repository,
    authorization: options.authorization ?? new DenyAllAuthorizationPolicy(),
  });

  return { service };
}

/**
 * B1 has no authentication. The default actor is a guest and the default
 * policy denies every administrative action. B2 replaces the resolver and
 * policy without changing the catalogue routes.
 */
export const unauthenticatedActorResolver: ActorResolver = () => ({
  type: 'guest',
  id: null,
});

export interface RegisterCatalogueOptions extends CatalogueModuleOptions {
  resolveActor?: ActorResolver;
}

export async function registerCatalogue(
  app: FastifyInstance,
  options: RegisterCatalogueOptions
): Promise<CatalogueModule> {
  const module = createCatalogueModule(options);

  await app.register(
    async (instance) => {
      await catalogueRoutes(instance, {
        service: module.service,
        resolveActor: options.resolveActor ?? unauthenticatedActorResolver,
      });
    },
    { prefix: '/api/v1' }
  );

  return module;
}

export { CatalogueService } from './application/catalogue-service.js';
export { toPublicProduct } from './application/public-dto.js';
export type {
  PublicProductDto,
  PublicProductPage,
} from './application/public-dto.js';
export type { Category } from './domain/product.js';
