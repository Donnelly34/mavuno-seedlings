import type { FastifyInstance, FastifyRequest } from 'fastify';

import { requireCsrf } from '../../../platform/auth/csrf.js';
import type { Actor } from '../../../shared/policies/authorization.js';
import type { CatalogueService } from '../application/catalogue-service.js';
import {
  adminProductQuerySchema,
  idParamSchema,
  publicProductQuerySchema,
  publicationBodySchema,
} from '../application/validation.js';

export type ActorResolver = (
  request: FastifyRequest
) => Actor | Promise<Actor>;

export interface CatalogueRoutesOptions {
  service: CatalogueService;
  resolveActor: ActorResolver;
}

/**
 * Catalogue HTTP surface.
 *
 * Public routes expose only published AND verified products. Administrative
 * routes are denied unless the injected authorization policy permits the
 * actor; B1 ships with deny-all and B2 supplies authentication.
 */
export async function catalogueRoutes(
  app: FastifyInstance,
  options: CatalogueRoutesOptions
): Promise<void> {
  const { service, resolveActor } = options;

  app.get('/products', async (request) => {
    const query = publicProductQuerySchema.parse(request.query);
    const page = await service.listPublicProducts(query);

    return {
      data: page.items,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total: page.total,
        totalPages: Math.max(1, Math.ceil(page.total / query.pageSize)),
      },
    };
  });

  app.get('/products/:id', async (request) => {
    const { id } = idParamSchema.parse(request.params);
    return { data: await service.getPublicProduct(id) };
  });

  app.get('/categories', async () => {
    return { data: await service.listCategories() };
  });

  app.get('/admin/catalogue/products', async (request) => {
    const actor = await resolveActor(request);
    const query = adminProductQuerySchema.parse(request.query);
    const page = await service.adminListProducts(actor, query);
    return {
      data: page.items,
      meta: {
        total: page.total,
        page: query.page,
        pageSize: query.pageSize,
      },
    };
  });

  app.get('/admin/catalogue/products/:id', async (request) => {
    const actor = await resolveActor(request);
    const { id } = idParamSchema.parse(request.params);
    return { data: await service.adminGetProduct(actor, id) };
  });

  app.post('/admin/catalogue/products', async (request, reply) => {
    requireCsrf(request);
    const actor = await resolveActor(request);
    const product = await service.createProduct(actor, request.body);
    reply.status(201);
    return { data: product };
  });

  app.patch('/admin/catalogue/products/:id', async (request) => {
    requireCsrf(request);
    const actor = await resolveActor(request);
    const { id } = idParamSchema.parse(request.params);
    return { data: await service.updateProduct(actor, id, request.body) };
  });

  app.patch('/admin/catalogue/products/:id/publication', async (request) => {
    requireCsrf(request);
    const actor = await resolveActor(request);
    const { id } = idParamSchema.parse(request.params);
    const { status } = publicationBodySchema.parse(request.body);
    return { data: await service.setPublicationStatus(actor, id, status) };
  });

  app.post('/admin/catalogue/categories', async (request, reply) => {
    requireCsrf(request);
    const actor = await resolveActor(request);
    const category = await service.createCategory(actor, request.body);
    reply.status(201);
    return { data: category };
  });

  app.patch('/admin/catalogue/categories/:id', async (request) => {
    requireCsrf(request);
    const actor = await resolveActor(request);
    const { id } = idParamSchema.parse(request.params);
    return { data: await service.updateCategory(actor, id, request.body) };
  });
}
