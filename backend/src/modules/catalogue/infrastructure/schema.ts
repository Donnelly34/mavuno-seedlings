import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Catalogue persistence.
 *
 * Catalogue owns identity, classification, media references and publication
 * state. It deliberately does NOT own price or stock: those belong to Pricing
 * and Inventory in later modules.
 */
export const publicationStatusEnum = pgEnum('publication_status', [
  'draft',
  'in_review',
  'published',
  'archived',
]);

export const verificationStatusEnum = pgEnum('verification_status', [
  'unverified',
  'in_review',
  'verified',
  'rejected',
]);

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  label: text('label').notNull(),
  emoji: text('emoji'),
  colorHex: text('color_hex'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    botanicalName: text('botanical_name').notNull(),
    description: text('description').notNull(),
    growingGuide: text('growing_guide'),
    heightAtDelivery: text('height_at_delivery'),
    publicationStatus: publicationStatusEnum('publication_status')
      .notNull()
      .default('draft'),
    verificationStatus: verificationStatusEnum('verification_status')
      .notNull()
      .default('unverified'),
    source: text('source'),
    primaryImageId: uuid('primary_image_id'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('products_slug_unique').on(table.slug),
    index('products_category_idx').on(table.categoryId),
    index('products_publication_idx').on(
      table.publicationStatus,
      table.verificationStatus
    ),
    check(
      'products_published_requires_verified',
      sql`${table.publicationStatus} <> 'published' OR ${table.verificationStatus} = 'verified'`
    ),
    check(
      'products_published_requires_primary_image',
      sql`${table.publicationStatus} <> 'published' OR ${table.primaryImageId} IS NOT NULL`
    ),
  ]
);

export const productImages = pgTable(
  'product_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    altText: text('alt_text').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('product_images_url_unique').on(table.productId, table.url),
    uniqueIndex('product_images_product_id_id_unique').on(
      table.productId,
      table.id
    ),
  ]
);

export const tags = pgTable('tags', {
  id: text('id').primaryKey(),
  label: text('label').notNull(),
});

export const productTags = pgTable(
  'product_tags',
  {
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    tagId: text('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'restrict' }),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.tagId] }),
    index('product_tags_tag_idx').on(table.tagId),
  ]
);

export const climateZones = pgTable('climate_zones', {
  code: text('code').primaryKey(),
  label: text('label').notNull(),
});

export const productClimateZones = pgTable(
  'product_climate_zones',
  {
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    zoneCode: text('zone_code')
      .notNull()
      .references(() => climateZones.code, { onDelete: 'restrict' }),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.zoneCode] }),
    index('product_climate_zones_zone_idx').on(table.zoneCode),
  ]
);

/**
 * Unverified legacy commercial values, preserved for provenance only.
 * Never read as authoritative price or inventory.
 */
export const legacyCatalogueSnapshots = pgTable(
  'legacy_catalogue_snapshots',
  {
    productId: text('product_id')
      .primaryKey()
      .references(() => products.id, { onDelete: 'cascade' }),
    legacyPrice: integer('legacy_price'),
    legacyStock: integer('legacy_stock'),
    legacyRating: numeric('legacy_rating', { precision: 3, scale: 2 }),
    legacyReviewCount: integer('legacy_review_count'),
    legacyImageUrl: text('legacy_image_url'),
    sourceFile: text('source_file').notNull(),
    sourceHash: text('source_hash').notNull(),
    legacyRecordHash: text('legacy_record_hash'),
    importedAt: timestamp('imported_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  }
);

/** Append-only administrative audit trail for catalogue mutations. */
export const catalogueEvents = pgTable(
  'catalogue_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    eventType: text('event_type').notNull(),
    productId: text('product_id').references(() => products.id, {
      onDelete: 'restrict',
    }),
    categoryId: text('category_id').references(() => categories.id, {
      onDelete: 'restrict',
    }),
    actorType: text('actor_type').notNull(),
    actorId: text('actor_id'),
    payload: jsonb('payload').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('catalogue_events_product_idx').on(table.productId, table.createdAt),
  ]
);
