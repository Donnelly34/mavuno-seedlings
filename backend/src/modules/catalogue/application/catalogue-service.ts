import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../../platform/http/errors.js';
import type {
  Actor,
  AuthorizationPolicy,
} from '../../../shared/policies/authorization.js';
import type {
  CatalogueActor,
  CatalogueRepository,
} from '../domain/repository.js';
import type { Category, Product, ProductPage } from '../domain/product.js';
import {
  toPublicProduct,
  type PublicProductDto,
  type PublicProductPage,
} from './public-dto.js';
import {
  adminProductQuerySchema,
  categoryInputSchema,
  categoryUpdateSchema,
  productInputSchema,
  productUpdateSchema,
  publicProductQuerySchema,
  type AdminProductQuery,
  type PublicProductQuery,
} from './validation.js';

export interface CatalogueServiceDeps {
  repository: CatalogueRepository;
  authorization: AuthorizationPolicy;
}

const PERMISSION_READ = 'catalogue:read';
const PERMISSION_WRITE = 'catalogue:write';

function toCatalogueActor(actor: Actor): CatalogueActor {
  return { type: actor.type, id: actor.id };
}

export function slugify(name: string, id: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return `${base}-${id}`.slice(0, 160).replace(/-+$/g, '');
}

export class CatalogueService {
  private readonly repository: CatalogueRepository;
  private readonly authorization: AuthorizationPolicy;

  constructor(deps: CatalogueServiceDeps) {
    this.repository = deps.repository;
    this.authorization = deps.authorization;
  }

  private assertPermission(actor: Actor, permission: string): void {
    if (!this.authorization.can(actor, permission)) {
      throw new ForbiddenError(
        'You are not permitted to perform this catalogue operation.'
      );
    }
  }

  async listPublicProducts(query: PublicProductQuery): Promise<PublicProductPage> {
    const parsed = publicProductQuerySchema.parse(query);

    // BUSINESS RULE: the public surface never exposes drafts or unverified
    // products. The filter is applied in the query itself so pagination totals
    // cannot leak the existence of unpublished records.
    const page = await this.repository.listProducts({
      page: parsed.page,
      pageSize: parsed.pageSize,
      ...(parsed.category ? { categoryId: parsed.category } : {}),
      ...(parsed.q ? { search: parsed.q } : {}),
      ...(parsed.tag ? { tag: parsed.tag } : {}),
      ...(parsed.zone ? { climateZone: parsed.zone } : {}),
      publicationStatus: 'published',
      verificationStatus: 'verified',
    });

    return { total: page.total, items: page.items.map(toPublicProduct) };
  }

  async getPublicProduct(id: string): Promise<PublicProductDto> {
    const product = await this.repository.findProductById(id);

    if (
      !product ||
      product.publicationStatus !== 'published' ||
      product.verificationStatus !== 'verified'
    ) {
      throw new NotFoundError('Product not found.');
    }

    return toPublicProduct(product);
  }

  async listCategories(): Promise<Category[]> {
    return this.repository.listCategories();
  }

  async adminListProducts(
    actor: Actor,
    query: AdminProductQuery
  ): Promise<ProductPage> {
    this.assertPermission(actor, PERMISSION_READ);
    const parsed = adminProductQuerySchema.parse(query);

    return this.repository.listProducts({
      page: parsed.page,
      pageSize: parsed.pageSize,
      ...(parsed.category ? { categoryId: parsed.category } : {}),
      ...(parsed.q ? { search: parsed.q } : {}),
      ...(parsed.tag ? { tag: parsed.tag } : {}),
      ...(parsed.zone ? { climateZone: parsed.zone } : {}),
      ...(parsed.publicationStatus
        ? { publicationStatus: parsed.publicationStatus }
        : {}),
      ...(parsed.verificationStatus
        ? { verificationStatus: parsed.verificationStatus }
        : {}),
    });
  }

  async adminGetProduct(actor: Actor, id: string): Promise<Product> {
    this.assertPermission(actor, PERMISSION_READ);
    const product = await this.repository.findProductById(id);
    if (!product) throw new NotFoundError('Product not found.');
    return product;
  }

  async createProduct(actor: Actor, raw: unknown): Promise<Product> {
    this.assertPermission(actor, PERMISSION_WRITE);
    const input = productInputSchema.parse(raw);

    const category = await this.repository.findCategoryById(input.categoryId);
    if (!category) {
      throw new ValidationError('Unknown category.', [
        {
          field: 'categoryId',
          code: 'CATEGORY_NOT_FOUND',
          message: 'The category does not exist.',
        },
      ]);
    }

    const existing = await this.repository.findProductById(input.id);
    if (existing) {
      throw new ConflictError(
        'A product with this identifier already exists.',
        'PRODUCT_EXISTS'
      );
    }

    return this.repository.createProduct(
      {
        id: input.id,
        slug: input.slug ?? slugify(input.name, input.id),
        name: input.name,
        categoryId: input.categoryId,
        botanicalName: input.botanicalName,
        description: input.description,
        growingGuide: input.growingGuide ?? null,
        heightAtDelivery: input.heightAtDelivery ?? null,
        climateZones: input.climateZones,
        tags: input.tags,
        images: input.images,
        publicationStatus: input.publicationStatus,
        verificationStatus: input.verificationStatus,
        source: input.source ?? null,
      },
      toCatalogueActor(actor)
    );
  }

  async updateProduct(
    actor: Actor,
    id: string,
    raw: unknown
  ): Promise<Product> {
    this.assertPermission(actor, PERMISSION_WRITE);

    const existing = await this.repository.findProductById(id);
    if (!existing) throw new NotFoundError('Product not found.');

    const patch = productUpdateSchema.parse(raw);

    if (patch.categoryId) {
      const category = await this.repository.findCategoryById(patch.categoryId);
      if (!category) {
        throw new ValidationError('Unknown category.', [
          {
            field: 'categoryId',
            code: 'CATEGORY_NOT_FOUND',
            message: 'The category does not exist.',
          },
        ]);
      }
    }

    // Validate the merged entity so cross-field rules (primary image,
    // publication requires verification) always apply.
    productInputSchema.parse({
      id,
      slug: patch.slug ?? existing.slug,
      name: patch.name ?? existing.name,
      categoryId: patch.categoryId ?? existing.categoryId,
      botanicalName: patch.botanicalName ?? existing.botanicalName,
      description: patch.description ?? existing.description,
      growingGuide:
        patch.growingGuide !== undefined
          ? patch.growingGuide
          : existing.growingGuide,
      heightAtDelivery:
        patch.heightAtDelivery !== undefined
          ? patch.heightAtDelivery
          : existing.heightAtDelivery,
      climateZones: patch.climateZones ?? existing.climateZones,
      tags: patch.tags ?? existing.tags,
      images: patch.images ?? existing.images,
      publicationStatus:
        patch.publicationStatus ?? existing.publicationStatus,
      verificationStatus:
        patch.verificationStatus ?? existing.verificationStatus,
      source: patch.source !== undefined ? patch.source : existing.source,
    });

    const updated = await this.repository.updateProduct(
      id,
      patch,
      toCatalogueActor(actor)
    );
    if (!updated) throw new NotFoundError('Product not found.');
    return updated;
  }

  async setPublicationStatus(
    actor: Actor,
    id: string,
    status: Product['publicationStatus']
  ): Promise<Product> {
    this.assertPermission(actor, PERMISSION_WRITE);

    const existing = await this.repository.findProductById(id);
    if (!existing) throw new NotFoundError('Product not found.');

    if (status === 'published') {
      // BUSINESS RULE: publication is a promise to the customer that the
      // product exists, has been checked and can be shown. Verification and a
      // primary image are therefore preconditions, not warnings. The database
      // also enforces this (CHECK published => verified, composite image FK).
      if (existing.verificationStatus !== 'verified') {
        throw new ValidationError('Cannot publish an unverified product.', [
          {
            field: 'status',
            code: 'NOT_VERIFIED',
            message: 'Verification must be completed before publication.',
          },
        ]);
      }
      if (existing.images.length === 0) {
        throw new ValidationError('Cannot publish without an image.', [
          {
            field: 'images',
            code: 'IMAGE_REQUIRED',
            message: 'At least one image is required for publication.',
          },
        ]);
      }
    }

    const updated = await this.repository.setPublicationStatus(
      id,
      status,
      toCatalogueActor(actor)
    );
    if (!updated) throw new NotFoundError('Product not found.');
    return updated;
  }

  async createCategory(actor: Actor, raw: unknown): Promise<Category> {
    this.assertPermission(actor, PERMISSION_WRITE);
    const input = categoryInputSchema.parse(raw);

    const existing = await this.repository.findCategoryById(input.id);
    if (existing) {
      throw new ConflictError(
        'A category with this identifier already exists.',
        'CATEGORY_EXISTS'
      );
    }

    return this.repository.createCategory(input, toCatalogueActor(actor));
  }

  async updateCategory(
    actor: Actor,
    id: string,
    raw: unknown
  ): Promise<Category> {
    this.assertPermission(actor, PERMISSION_WRITE);
    const patch = categoryUpdateSchema.parse(raw);

    const updated = await this.repository.updateCategory(
      id,
      patch,
      toCatalogueActor(actor)
    );
    if (!updated) throw new NotFoundError('Category not found.');
    return updated;
  }
}
