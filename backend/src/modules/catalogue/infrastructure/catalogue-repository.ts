import { randomUUID } from 'node:crypto';

import {
  and,
  asc,
  count,
  eq,
  ilike,
  inArray,
  notInArray,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';

import type { Database } from '../../../platform/db/client.js';
import type {
  CatalogueActor,
  CatalogueRepository,
  ProductCreateData,
  ProductUpdateData,
} from '../domain/repository.js';
import type {
  Category,
  CategoryInput,
  CategoryUpdate,
  Product,
  ProductFilters,
  ProductPage,
  PublicationStatus,
} from '../domain/product.js';
import {
  categories,
  catalogueEvents,
  climateZones,
  productClimateZones,
  productImages,
  products,
  productTags,
  tags,
} from './schema.js';

type Transaction = Parameters<
  Parameters<Database['transaction']>[0]
>[0];

type ProductRow = typeof products.$inferSelect;
type CategoryRow = typeof categories.$inferSelect;

interface ProductWithCategory {
  product: ProductRow;
  category: CategoryRow;
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    label: row.label,
    emoji: row.emoji,
    colorHex: row.colorHex,
    sortOrder: row.sortOrder,
  };
}

export class DrizzleCatalogueRepository implements CatalogueRepository {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  async listProducts(filters: ProductFilters): Promise<ProductPage> {
    const conditions: SQL[] = [];

    if (filters.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }
    if (filters.publicationStatus) {
      conditions.push(eq(products.publicationStatus, filters.publicationStatus));
    }
    if (filters.verificationStatus) {
      conditions.push(
        eq(products.verificationStatus, filters.verificationStatus)
      );
    }
    if (filters.search) {
      const term = `%${filters.search}%`;
      const clause = or(
        ilike(products.name, term),
        ilike(products.botanicalName, term),
        ilike(products.description, term)
      );
      if (clause) conditions.push(clause);
    }
    if (filters.tag) {
      conditions.push(
        sqlExistsTag(filters.tag)
      );
    }
    if (filters.climateZone) {
      conditions.push(sqlExistsZone(filters.climateZone));
    }

    const where = conditions.length ? and(...conditions) : undefined;

    let countQuery = this.db
      .select({ value: count() })
      .from(products)
      .$dynamic();
    if (where) countQuery = countQuery.where(where);
    const countRows = await countQuery;
    const total = Number(countRows[0]?.value ?? 0);

    let rowsQuery = this.db
      .select({ product: products, category: categories })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .$dynamic();
    if (where) rowsQuery = rowsQuery.where(where);

    const rows = await rowsQuery
      .orderBy(asc(products.sortOrder), asc(products.id))
      .limit(filters.pageSize)
      .offset((filters.page - 1) * filters.pageSize);

    const items = await this.hydrate(rows);
    return { items, total };
  }

  async findProductById(id: string): Promise<Product | null> {
    const rows = await this.db
      .select({ product: products, category: categories })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, id))
      .limit(1);

    const hydrated = await this.hydrate(rows);
    return hydrated[0] ?? null;
  }

  async createProduct(
    input: ProductCreateData,
    actor: CatalogueActor
  ): Promise<Product> {
    await this.db.transaction(async (tx) => {
      await tx.insert(products).values({
        id: input.id,
        slug: input.slug,
        name: input.name,
        categoryId: input.categoryId,
        botanicalName: input.botanicalName,
        description: input.description,
        growingGuide: input.growingGuide,
        heightAtDelivery: input.heightAtDelivery,
        publicationStatus: input.publicationStatus,
        verificationStatus: input.verificationStatus,
        source: input.source,
      });

      await this.replaceTagsAndZones(tx, input.id, input);

      const { primaryId } = await this.insertImages(tx, input.id, input.images);
      await tx
        .update(products)
        .set({ primaryImageId: primaryId })
        .where(eq(products.id, input.id));

      await tx.insert(catalogueEvents).values({
        eventType: 'catalogue.product.created',
        productId: input.id,
        actorType: actor.type,
        actorId: actor.id,
        payload: {
          id: input.id,
          publicationStatus: input.publicationStatus,
          verificationStatus: input.verificationStatus,
        },
      });
    });

    const created = await this.findProductById(input.id);
    if (!created) throw new Error('Created product could not be read.');
    return created;
  }

  async updateProduct(
    id: string,
    input: ProductUpdateData,
    actor: CatalogueActor
  ): Promise<Product | null> {
    const changed = await this.db.transaction(async (tx) => {
      // NOTE: lock the product row before validating dependants. Images, tags
      // and zones are replaced below; without the lock two concurrent edits
      // could interleave their deletes and inserts.
      const existingRows = await tx
        .select()
        .from(products)
        .where(eq(products.id, id))
        .for('update');

      const existing = existingRows[0];
      if (!existing) return false;

      const values: Partial<typeof products.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (input.slug !== undefined) values.slug = input.slug;
      if (input.name !== undefined) values.name = input.name;
      if (input.categoryId !== undefined) values.categoryId = input.categoryId;
      if (input.botanicalName !== undefined)
        values.botanicalName = input.botanicalName;
      if (input.description !== undefined)
        values.description = input.description;
      if (input.growingGuide !== undefined)
        values.growingGuide = input.growingGuide;
      if (input.heightAtDelivery !== undefined)
        values.heightAtDelivery = input.heightAtDelivery;
      if (input.publicationStatus !== undefined)
        values.publicationStatus = input.publicationStatus;
      if (input.verificationStatus !== undefined)
        values.verificationStatus = input.verificationStatus;
      if (input.source !== undefined) values.source = input.source;

      await tx.update(products).set(values).where(eq(products.id, id));

      if (input.images !== undefined) {
        const { primaryId, ids } = await this.insertImages(
          tx,
          id,
          input.images
        );
        await tx
          .update(products)
          .set({ primaryImageId: primaryId })
          .where(eq(products.id, id));
        await tx
          .delete(productImages)
          .where(
            and(
              eq(productImages.productId, id),
              notInArray(productImages.id, ids)
            )
          );
      }

      if (input.tags !== undefined) {
        await tx.delete(productTags).where(eq(productTags.productId, id));
        if (input.tags.length) {
          await this.insertTags(tx, id, input.tags);
        }
      }

      if (input.climateZones !== undefined) {
        await tx
          .delete(productClimateZones)
          .where(eq(productClimateZones.productId, id));
        if (input.climateZones.length) {
          await this.insertZones(tx, id, input.climateZones);
        }
      }

      await tx.insert(catalogueEvents).values({
        eventType: 'catalogue.product.updated',
        productId: id,
        actorType: actor.type,
        actorId: actor.id,
        payload: {
          before: {
            name: existing.name,
            categoryId: existing.categoryId,
            publicationStatus: existing.publicationStatus,
            verificationStatus: existing.verificationStatus,
          },
          after: {
            name: input.name ?? existing.name,
            categoryId: input.categoryId ?? existing.categoryId,
            publicationStatus:
              input.publicationStatus ?? existing.publicationStatus,
            verificationStatus:
              input.verificationStatus ?? existing.verificationStatus,
          },
        },
      });

      return true;
    });

    return changed ? this.findProductById(id) : null;
  }

  async setPublicationStatus(
    id: string,
    status: PublicationStatus,
    actor: CatalogueActor
  ): Promise<Product | null> {
    const changed = await this.db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(products)
        .where(eq(products.id, id))
        .for('update');

      const existing = rows[0];
      if (!existing) return false;

      await tx
        .update(products)
        .set({ publicationStatus: status, updatedAt: new Date() })
        .where(eq(products.id, id));

      await tx.insert(catalogueEvents).values({
        eventType: 'catalogue.product.publication_changed',
        productId: id,
        actorType: actor.type,
        actorId: actor.id,
        payload: {
          from: existing.publicationStatus,
          to: status,
          verificationStatus: existing.verificationStatus,
        },
      });

      return true;
    });

    return changed ? this.findProductById(id) : null;
  }

  async listCategories(): Promise<Category[]> {
    const rows = await this.db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.id));
    return rows.map(toCategory);
  }

  async findCategoryById(id: string): Promise<Category | null> {
    const rows = await this.db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);
    return rows[0] ? toCategory(rows[0]) : null;
  }

  async createCategory(
    input: CategoryInput,
    actor: CatalogueActor
  ): Promise<Category> {
    return this.db.transaction(async (tx) => {
      const rows = await tx
        .insert(categories)
        .values({
          id: input.id,
          label: input.label,
          emoji: input.emoji ?? null,
          colorHex: input.colorHex ?? null,
          sortOrder: input.sortOrder ?? 0,
        })
        .returning();

      await tx.insert(catalogueEvents).values({
        eventType: 'catalogue.category.created',
        categoryId: input.id,
        actorType: actor.type,
        actorId: actor.id,
        payload: { id: input.id, label: input.label },
      });

      const row = rows[0];
      if (!row) throw new Error('Created category could not be read.');
      return toCategory(row);
    });
  }

  async updateCategory(
    id: string,
    input: CategoryUpdate,
    actor: CatalogueActor
  ): Promise<Category | null> {
    return this.db.transaction(async (tx) => {
      const values: Partial<typeof categories.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (input.label !== undefined) values.label = input.label;
      if (input.emoji !== undefined) values.emoji = input.emoji;
      if (input.colorHex !== undefined) values.colorHex = input.colorHex;
      if (input.sortOrder !== undefined) values.sortOrder = input.sortOrder;

      const rows = await tx
        .update(categories)
        .set(values)
        .where(eq(categories.id, id))
        .returning();

      const row = rows[0];
      if (!row) return null;

      await tx.insert(catalogueEvents).values({
        eventType: 'catalogue.category.updated',
        categoryId: id,
        actorType: actor.type,
        actorId: actor.id,
        payload: { id, ...input },
      });

      return toCategory(row);
    });
  }

  private async hydrate(rows: ProductWithCategory[]): Promise<Product[]> {
    // NOTE: hydrate a whole page with three batched queries instead of
    // querying images/tags/zones per product (avoids N+1 round trips).
    const ids = rows.map((row) => row.product.id);
    if (ids.length === 0) return [];

    const [imageRows, tagRows, zoneRows] = await Promise.all([
      this.db
        .select()
        .from(productImages)
        .where(inArray(productImages.productId, ids))
        .orderBy(asc(productImages.sortOrder)),
      this.db
        .select()
        .from(productTags)
        .where(inArray(productTags.productId, ids))
        .orderBy(asc(productTags.sortOrder)),
      this.db
        .select()
        .from(productClimateZones)
        .where(inArray(productClimateZones.productId, ids))
        .orderBy(asc(productClimateZones.zoneCode)),
    ]);

    const imagesBy = new Map<string, typeof imageRows>();
    for (const image of imageRows) {
      const list = imagesBy.get(image.productId) ?? [];
      list.push(image);
      imagesBy.set(image.productId, list);
    }

    const tagsBy = new Map<string, string[]>();
    for (const entry of tagRows) {
      const list = tagsBy.get(entry.productId) ?? [];
      list.push(entry.tagId);
      tagsBy.set(entry.productId, list);
    }

    const zonesBy = new Map<string, string[]>();
    for (const entry of zoneRows) {
      const list = zonesBy.get(entry.productId) ?? [];
      list.push(entry.zoneCode);
      zonesBy.set(entry.productId, list);
    }

    return rows.map(({ product, category }) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      categoryId: product.categoryId,
      category: { id: category.id, label: category.label },
      botanicalName: product.botanicalName,
      description: product.description,
      growingGuide: product.growingGuide,
      heightAtDelivery: product.heightAtDelivery,
      climateZones: zonesBy.get(product.id) ?? [],
      tags: tagsBy.get(product.id) ?? [],
      images: (imagesBy.get(product.id) ?? []).map((image) => ({
        url: image.url,
        altText: image.altText,
        sortOrder: image.sortOrder,
        isPrimary: image.id === product.primaryImageId,
      })),
      publicationStatus: product.publicationStatus,
      verificationStatus: product.verificationStatus,
      source: product.source,
      sortOrder: product.sortOrder,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    }));
  }

  private async insertImages(
    tx: Transaction,
    productId: string,
    images: NonNullable<ProductUpdateData['images']>
  ): Promise<{ primaryId: string; ids: string[] }> {
    const rows = images.map((image) => ({
      id: randomUUID(),
      productId,
      url: image.url,
      altText: image.altText,
      sortOrder: image.sortOrder,
    }));

    await tx.insert(productImages).values(rows);

    const primaryIndex = images.findIndex((image) => image.isPrimary);
    const primaryId = rows[primaryIndex]?.id;
    if (!primaryId) {
      throw new Error('A primary image is required.');
    }

    return { primaryId, ids: rows.map((row) => row.id) };
  }

  private async replaceTagsAndZones(
    tx: Transaction,
    productId: string,
    input: ProductUpdateData
  ): Promise<void> {
    if (input.tags?.length) {
      await this.insertTags(tx, productId, input.tags);
    }
    if (input.climateZones?.length) {
      await this.insertZones(tx, productId, input.climateZones);
    }
  }

  private async insertTags(
    tx: Transaction,
    productId: string,
    tagList: string[]
  ): Promise<void> {
    await tx
      .insert(tags)
      .values(tagList.map((tag) => ({ id: tag, label: tag })))
      .onConflictDoNothing();

    await tx.insert(productTags).values(
      tagList.map((tag, index) => ({
        productId,
        tagId: tag,
        sortOrder: index,
      }))
    );
  }

  private async insertZones(
    tx: Transaction,
    productId: string,
    zones: string[]
  ): Promise<void> {
    await tx
      .insert(climateZones)
      .values(zones.map((zone) => ({ code: zone, label: zone })))
      .onConflictDoNothing();

    await tx.insert(productClimateZones).values(
      zones.map((zone) => ({
        productId,
        zoneCode: zone,
      }))
    );
  }
}

function sqlExistsTag(tagId: string): SQL {
  return sql`EXISTS (
    SELECT 1 FROM ${productTags} pt
     WHERE pt.product_id = ${products.id} AND pt.tag_id = ${tagId}
  )`;
}

function sqlExistsZone(zoneCode: string): SQL {
  return sql`EXISTS (
    SELECT 1 FROM ${productClimateZones} pcz
     WHERE pcz.product_id = ${products.id} AND pcz.zone_code = ${zoneCode}
  )`;
}
