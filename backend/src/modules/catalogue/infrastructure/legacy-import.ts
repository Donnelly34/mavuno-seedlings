import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { count, eq } from 'drizzle-orm';
import { z } from 'zod';

import type { Database } from '../../../platform/db/client.js';
import {
  categories,
  climateZones,
  legacyCatalogueSnapshots,
  productClimateZones,
  productImages,
  products,
  productTags,
  tags,
} from './schema.js';

const legacyCategorySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  emoji: z.string(),
  color: z.string(),
});

const legacyProductSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,63}$/),
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().nonnegative(),
  botanicalName: z.string().min(1),
  description: z.string().min(1),
  growingGuide: z.string(),
  heightAtDelivery: z.string(),
  climateZones: z.array(z.string().min(1)),
  stock: z.number().int().nonnegative(),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  tags: z.array(z.string().min(1)),
  image: z.string().min(1),
});

type LegacyCategory = z.infer<typeof legacyCategorySchema>;
type LegacyProduct = z.infer<typeof legacyProductSchema>;

export interface LegacyImportReport {
  categories: number;
  products: number;
  images: number;
  tags: number;
  climateZones: number;
  snapshots: number;
  skippedProducts: number;
  changedSourceRecords: number;
  sourceFile: string;
  sourceHash: string;
}

export const DEFAULT_LEGACY_CATALOGUE_PATH = fileURLToPath(
  new URL('../../../../../src/data/products.js', import.meta.url)
);

function toSlug(name: string, id: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base}-${id}`.slice(0, 160).replace(/-+$/g, '');
}

/**
 * Deterministic per-record hash of every legacy field. Stored with the
 * snapshot so a later import can distinguish "source changed" from
 * "database was edited" without overwriting either.
 */
function legacyRecordHash(product: LegacyProduct): string {
  const canonical = JSON.stringify({
    id: product.id,
    name: product.name,
    category: product.category,
    botanicalName: product.botanicalName,
    description: product.description,
    growingGuide: product.growingGuide,
    heightAtDelivery: product.heightAtDelivery,
    climateZones: [...product.climateZones].sort(),
    tags: [...product.tags].sort(),
    image: product.image,
    price: product.price,
    stock: product.stock,
    rating: product.rating,
    reviewCount: product.reviewCount,
  });

  return createHash('sha256').update(canonical).digest('hex');
}

async function loadLegacyCatalogue(sourcePath: string): Promise<{
  categories: LegacyCategory[];
  products: LegacyProduct[];
  sourceHash: string;
}> {
  const sourceText = await readFile(sourcePath, 'utf8');
  const sourceHash = createHash('sha256').update(sourceText).digest('hex');

  const module = (await import(pathToFileURL(sourcePath).href)) as {
    CATEGORIES?: unknown;
    PRODUCTS?: unknown;
  };

  const parsedCategories = z
    .array(legacyCategorySchema)
    .parse(module.CATEGORIES);
  const parsedProducts = z.array(legacyProductSchema).parse(module.PRODUCTS);

  const categoryIds = new Set(parsedCategories.map((category) => category.id));
  for (const product of parsedProducts) {
    if (!categoryIds.has(product.category)) {
      throw new Error(
        `Legacy product ${product.id} references unknown category ${product.category}.`
      );
    }
  }

  if (new Set(parsedProducts.map((product) => product.id)).size !== parsedProducts.length) {
    throw new Error('Legacy catalogue contains duplicate product IDs.');
  }

  return {
    categories: parsedCategories,
    products: parsedProducts,
    sourceHash,
  };
}

/**
 * Imports the 53 legacy products and 10 categories as DRAFT/UNVERIFIED records.
 *
 * Commercial values that Catalogue does not own (price, stock, rating, review
 * count) are preserved in `legacy_catalogue_snapshots` for provenance and are
 * never exposed as authoritative. The import is idempotent: existing products
 * are skipped and the whole run is one transaction.
 */
export async function importLegacyCatalogue(
  db: Database,
  sourcePath: string = DEFAULT_LEGACY_CATALOGUE_PATH
): Promise<LegacyImportReport> {
  const { categories: legacyCategories, products: legacyProducts, sourceHash } =
    await loadLegacyCatalogue(sourcePath);

  let skippedProducts = 0;
  let changedSourceRecords = 0;

  await db.transaction(async (tx) => {
    for (const [index, category] of legacyCategories.entries()) {
      await tx
        .insert(categories)
        .values({
          id: category.id,
          label: category.label,
          emoji: category.emoji,
          colorHex: category.color,
          sortOrder: index,
        })
        .onConflictDoNothing();
    }

    for (const [index, product] of legacyProducts.entries()) {
      const recordHash = legacyRecordHash(product);

      const inserted = await tx
        .insert(products)
        .values({
          id: product.id,
          slug: toSlug(product.name, product.id),
          name: product.name,
          categoryId: product.category,
          botanicalName: product.botanicalName,
          description: product.description,
          growingGuide: product.growingGuide,
          heightAtDelivery: product.heightAtDelivery,
          publicationStatus: 'draft',
          verificationStatus: 'unverified',
          source: `legacy:${sourcePath}`,
          sortOrder: index,
        })
        .onConflictDoNothing()
        .returning({ id: products.id });

      if (inserted.length === 0) {
        skippedProducts += 1;

        const [snapshot] = await tx
          .select({ hash: legacyCatalogueSnapshots.legacyRecordHash })
          .from(legacyCatalogueSnapshots)
          .where(eq(legacyCatalogueSnapshots.productId, product.id))
          .limit(1);

        // A missing/legacy null hash is reported as drift rather than
        // silently assumed unchanged. The import never overwrites the row.
        if (snapshot?.hash !== recordHash) {
          changedSourceRecords += 1;
        }
        continue;
      }

      const [image] = await tx
        .insert(productImages)
        .values({
          productId: product.id,
          url: product.image,
          altText: product.name,
          sortOrder: 0,
        })
        .returning({ id: productImages.id });

      if (!image) {
        throw new Error(`Image for ${product.id} was not created.`);
      }

      await tx
        .update(products)
        .set({ primaryImageId: image.id })
        .where(eq(products.id, product.id));

      for (const [tagIndex, tag] of product.tags.entries()) {
        await tx
          .insert(tags)
          .values({ id: tag, label: tag })
          .onConflictDoNothing();
        await tx.insert(productTags).values({
          productId: product.id,
          tagId: tag,
          sortOrder: tagIndex,
        });
      }

      for (const zone of product.climateZones) {
        await tx
          .insert(climateZones)
          .values({ code: zone, label: zone })
          .onConflictDoNothing();
        await tx.insert(productClimateZones).values({
          productId: product.id,
          zoneCode: zone,
        });
      }

      await tx.insert(legacyCatalogueSnapshots).values({
        productId: product.id,
        legacyPrice: product.price,
        legacyStock: product.stock,
        legacyRating: product.rating.toFixed(2),
        legacyReviewCount: product.reviewCount,
        legacyImageUrl: product.image,
        sourceFile: sourcePath,
        sourceHash,
        legacyRecordHash: recordHash,
      });
    }
  });

  const [categoryTotal] = await db.select({ value: count() }).from(categories);
  const [productTotal] = await db.select({ value: count() }).from(products);
  const [imageTotal] = await db.select({ value: count() }).from(productImages);
  const [tagTotal] = await db.select({ value: count() }).from(tags);
  const [zoneTotal] = await db.select({ value: count() }).from(climateZones);
  const [snapshotTotal] = await db
    .select({ value: count() })
    .from(legacyCatalogueSnapshots);

  return {
    categories: Number(categoryTotal?.value ?? 0),
    products: Number(productTotal?.value ?? 0),
    images: Number(imageTotal?.value ?? 0),
    tags: Number(tagTotal?.value ?? 0),
    climateZones: Number(zoneTotal?.value ?? 0),
    snapshots: Number(snapshotTotal?.value ?? 0),
    skippedProducts,
    changedSourceRecords,
    sourceFile: sourcePath,
    sourceHash,
  };
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isEntrypoint) {
  const { createDatabase } = await import('../../../platform/db/client.js');
  const { closePool } = await import('../../../platform/db/pool.js');

  const sourcePath = process.argv[2] ?? DEFAULT_LEGACY_CATALOGUE_PATH;
  const db = createDatabase();

  try {
    const report = await importLegacyCatalogue(db, sourcePath);
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await closePool();
  }
}
