import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { resetEnvCache } from '../../src/config/env.js';
import { createDatabase } from '../../src/platform/db/client.js';
import { runMigrations } from '../../src/platform/db/migrate.js';
import { closePool, getPool } from '../../src/platform/db/pool.js';
import { buildServer } from '../../src/platform/http/server.js';
import { createCatalogueModule } from '../../src/modules/catalogue/index.js';
import { DrizzleCatalogueRepository } from '../../src/modules/catalogue/infrastructure/catalogue-repository.js';
import { catalogueRoutes } from '../../src/modules/catalogue/http/routes.js';
import {
  DEFAULT_LEGACY_CATALOGUE_PATH,
  importLegacyCatalogue,
} from '../../src/modules/catalogue/infrastructure/legacy-import.js';
import {
  DenyAllAuthorizationPolicy,
  type AuthorizationPolicy,
} from '../../src/shared/policies/authorization.js';
import { ForbiddenError, ValidationError } from '../../src/platform/http/errors.js';
import { requireDestructiveTestDatabase } from '../helpers/test-database.js';

const testUrl = process.env.TEST_DATABASE_URL;

const allowAll: AuthorizationPolicy = { can: () => true };
const adminActor = { type: 'admin' as const, id: 'test-admin' };

test('catalogue migration, import, repository, publication and API', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  const pool = getPool();
  const db = createDatabase();

  t.after(async () => {
    await closePool();
  });

  // Destructive: this test truncates the catalogue tables in the guarded DB.
  await requireDestructiveTestDatabase(pool);

  await runMigrations(
    pool,
    fileURLToPath(new URL('../../drizzle', import.meta.url))
  );

  await pool.query(`
    TRUNCATE catalogue_events, legacy_catalogue_snapshots,
             product_climate_zones, product_tags, product_images,
             products, categories, tags, climate_zones
    RESTART IDENTITY CASCADE
  `);

  const report = await importLegacyCatalogue(db, DEFAULT_LEGACY_CATALOGUE_PATH);

  assert.equal(report.categories, 10);
  assert.equal(report.products, 53);
  assert.equal(report.images, 53);
  assert.equal(report.snapshots, 53);
  assert.equal(report.tags, 79);
  assert.equal(report.climateZones, 6);
  assert.equal(report.skippedProducts, 0);
  assert.equal(report.changedSourceRecords, 0);

  const notDraft = await pool.query(
    `SELECT count(*)::int AS n FROM products
      WHERE publication_status <> 'draft' OR verification_status <> 'unverified'`
  );
  assert.equal(notDraft.rows[0]?.n, 0, 'legacy products must not be public');

  const priceColumns = await pool.query(
    `SELECT column_name FROM information_schema.columns
      WHERE table_name = 'products'
        AND column_name IN ('price', 'price_minor', 'stock', 'stock_quantity')`
  );
  assert.equal(priceColumns.rowCount, 0, 'catalogue must not own price/stock');

  const second = await importLegacyCatalogue(db, DEFAULT_LEGACY_CATALOGUE_PATH);
  assert.equal(second.skippedProducts, 53);
  assert.equal(second.products, 53);
  assert.equal(second.changedSourceRecords, 0);

  // A changed source record is detected by its per-record hash but must not
  // overwrite the existing catalogue row.
  const tempDir = await mkdtemp(join(tmpdir(), 'mavuno-legacy-'));
  t.after(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });
  const modifiedPath = join(tempDir, 'products.js');
  const sourceUrl = pathToFileURL(DEFAULT_LEGACY_CATALOGUE_PATH).href;
  await writeFile(
    modifiedPath,
    `import { CATEGORIES, PRODUCTS as LEGACY_PRODUCTS } from '${sourceUrl}';\n` +
      `export { CATEGORIES };\n` +
      `export const PRODUCTS = LEGACY_PRODUCTS.map((p) => p.id === 'av-001' ? { ...p, name: 'Hass Avocado (changed source)' } : p);\n`,
    'utf8'
  );

  const drift = await importLegacyCatalogue(db, modifiedPath);
  assert.equal(drift.skippedProducts, 53);
  assert.equal(drift.changedSourceRecords, 1);

  const hassAfterDrift = await pool.query<{ name: string }>(
    "SELECT name FROM products WHERE id = 'av-001'"
  );
  assert.equal(hassAfterDrift.rows[0]?.name, 'Hass Avocado');

  const denyModule = createCatalogueModule({
    db,
    authorization: new DenyAllAuthorizationPolicy(),
  });
  const allowModule = createCatalogueModule({ db, authorization: allowAll });
  const repository = new DrizzleCatalogueRepository(db);

  const hass = await repository.findProductById('av-001');
  assert.ok(hass);
  assert.equal(hass.name, 'Hass Avocado');
  assert.equal(hass.category.label, 'Avocados');
  assert.equal(hass.images.filter((image) => image.isPrimary).length, 1);
  assert.ok(hass.tags.includes('grafted'));
  assert.ok(hass.climateZones.includes('Highland'));

  const tagged = await repository.listProducts({
    tag: 'grafted',
    climateZone: 'Highland',
    page: 1,
    pageSize: 100,
  });
  assert.ok(tagged.total > 0, 'tag/zone EXISTS filters must work');

  const publicBefore = await denyModule.service.listPublicProducts({
    page: 1,
    pageSize: 20,
  });
  assert.equal(publicBefore.total, 0);

  await assert.rejects(
    denyModule.service.createProduct(
      { type: 'guest', id: null },
      {
        id: 'denied-001',
        name: 'Denied',
        categoryId: 'avocados',
        botanicalName: 'Denied plant',
        description: 'Must not be created.',
        images: [
          {
            url: 'https://example.com/denied.jpg',
            altText: 'Denied',
            sortOrder: 0,
            isPrimary: true,
          },
        ],
      }
    ),
    ForbiddenError
  );

  await assert.rejects(
    allowModule.service.createProduct(adminActor, {
      id: 'bad-category-001',
      name: 'Bad Category',
      categoryId: 'not-a-category',
      botanicalName: 'Bad',
      description: 'Unknown category.',
      images: [
        {
          url: 'https://example.com/bad.jpg',
          altText: 'Bad',
          sortOrder: 0,
          isPrimary: true,
        },
      ],
    }),
    ValidationError
  );

  const created = await allowModule.service.createProduct(adminActor, {
    id: 'test-001',
    name: 'Test Seedling',
    categoryId: 'avocados',
    botanicalName: 'Testus plantus',
    description: 'A test product created through the service.',
    climateZones: ['Highland'],
    tags: ['grafted'],
    images: [
      {
        url: 'https://example.com/test.jpg',
        altText: 'Test seedling',
        sortOrder: 0,
        isPrimary: true,
      },
    ],
  });
  assert.equal(created.publicationStatus, 'draft');

  const updatedChildren = await allowModule.service.updateProduct(
    adminActor,
    'test-001',
    {
      images: [
        {
          url: 'https://example.com/test-2.jpg',
          altText: 'Updated seedling',
          sortOrder: 0,
          isPrimary: true,
        },
      ],
      tags: ['rare'],
      climateZones: ['Coast'],
    }
  );
  assert.equal(updatedChildren.images.length, 1);
  assert.equal(updatedChildren.images[0]?.url, 'https://example.com/test-2.jpg');
  assert.deepEqual(updatedChildren.tags, ['rare']);
  assert.deepEqual(updatedChildren.climateZones, ['Coast']);

  // The database itself must reject publication of an unverified product,
  // even if application code is bypassed.
  await assert.rejects(
    pool.query(
      "UPDATE products SET publication_status = 'published' WHERE id = 'av-002'"
    ),
    /check constraint/
  );

  await assert.rejects(
    allowModule.service.setPublicationStatus(
      adminActor,
      'av-001',
      'published'
    ),
    ValidationError
  );

  await allowModule.service.updateProduct(adminActor, 'av-001', {
    verificationStatus: 'verified',
  });
  await allowModule.service.setPublicationStatus(
    adminActor,
    'av-001',
    'published'
  );

  const publicAfter = await allowModule.service.listPublicProducts({
    category: 'avocados',
    page: 1,
    pageSize: 20,
  });
  assert.equal(publicAfter.total, 1);
  assert.equal(publicAfter.items[0]?.id, 'av-001');

  const events = await pool.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM catalogue_events'
  );
  assert.ok(
    (events.rows[0]?.n ?? 0) >= 3,
    'create, update and publication must be audited'
  );

  const app = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await app.close();
  });

  await app.register(
    async (instance) => {
      await catalogueRoutes(instance, {
        service: allowModule.service,
        resolveActor: () => adminActor,
      });
    },
    { prefix: '/api/v1' }
  );

  const list = await app.inject({ method: 'GET', url: '/api/v1/products' });
  assert.equal(list.statusCode, 200);
  assert.equal(list.json().meta.total, 1);

  const detail = await app.inject({
    method: 'GET',
    url: '/api/v1/products/av-001',
  });
  assert.equal(detail.statusCode, 200);
  assert.equal(detail.json().data.id, 'av-001');

  const categories = await app.inject({
    method: 'GET',
    url: '/api/v1/categories',
  });
  assert.equal(categories.statusCode, 200);
  assert.equal(categories.json().data.length, 10);

  const adminList = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/catalogue/products',
  });
  assert.equal(adminList.statusCode, 200);

  const invalidQuery = await app.inject({
    method: 'GET',
    url: '/api/v1/products?bogus=1',
  });
  assert.equal(invalidQuery.statusCode, 422);
  assert.equal(invalidQuery.json().code, 'VALIDATION_ERROR');

  const deniedApp = await buildServer({
    checkDatabase: async () => true,
    logger: false,
  });
  t.after(async () => {
    await deniedApp.close();
  });
  await deniedApp.register(
    async (instance) => {
      await catalogueRoutes(instance, {
        service: denyModule.service,
        resolveActor: () => ({ type: 'guest', id: null }),
      });
    },
    { prefix: '/api/v1' }
  );

  const denied = await deniedApp.inject({
    method: 'GET',
    url: '/api/v1/admin/catalogue/products',
  });
  assert.equal(denied.statusCode, 403);

  // ---- Public catalogue hardening (V-01, V-02, V-03) ----

  await t.test('the module interface does not expose the repository', () => {
    assert.equal('repository' in allowModule, false);
    assert.deepEqual(Object.keys(allowModule), ['service']);
  });

  await t.test(
    'draft and verified-but-unpublished products are hidden from detail',
    async () => {
      await pool.query(
        "UPDATE products SET verification_status = 'verified' WHERE id = 'av-002'"
      );

      const detail = await app.inject({
        method: 'GET',
        url: '/api/v1/products/av-002',
      });

      assert.equal(detail.statusCode, 404);
      assert.equal(detail.json().code, 'NOT_FOUND');
      assert.ok(!detail.body.includes('Fuerte'));

      const list = await app.inject({
        method: 'GET',
        url: '/api/v1/products',
      });
      assert.equal(list.json().meta.total, 1);
    }
  );

  await t.test(
    'search, tag and zone filters cannot expose unpublished products',
    async () => {
      const search = await app.inject({
        method: 'GET',
        url: '/api/v1/products?q=Fuerte',
      });
      assert.equal(search.statusCode, 200);
      assert.equal(search.json().meta.total, 0);

      const tag = await app.inject({
        method: 'GET',
        url: '/api/v1/products?tag=pollinator',
      });
      assert.equal(tag.json().meta.total, 0);

      const zone = await app.inject({
        method: 'GET',
        url: '/api/v1/products?zone=Coast',
      });
      assert.equal(zone.json().meta.total, 0);
    }
  );

  await t.test(
    'pagination metadata counts only published products',
    async () => {
      const first = await app.inject({
        method: 'GET',
        url: '/api/v1/products?page=1&pageSize=1',
      });
      const firstBody = first.json();
      assert.equal(firstBody.meta.total, 1);
      assert.equal(firstBody.meta.totalPages, 1);
      assert.equal(firstBody.data.length, 1);

      const second = await app.inject({
        method: 'GET',
        url: '/api/v1/products?page=2&pageSize=1',
      });
      assert.equal(second.json().data.length, 0);
      assert.equal(second.json().meta.total, 1);
    }
  );

  await t.test(
    'public responses exclude internal and unowned fields',
    async () => {
      const detail = await app.inject({
        method: 'GET',
        url: '/api/v1/products/av-001',
      });
      const product = detail.json().data;

      for (const field of [
        'source',
        'sortOrder',
        'publicationStatus',
        'verificationStatus',
        'createdAt',
        'updatedAt',
        'price',
        'stock',
        'rating',
        'reviewCount',
        'categoryId',
      ]) {
        assert.equal(field in product, false, `unexpected public field: ${field}`);
      }

      assert.deepEqual(Object.keys(product).sort(), [
        'botanicalName',
        'category',
        'climateZones',
        'description',
        'growingGuide',
        'heightAtDelivery',
        'id',
        'images',
        'name',
        'tags',
      ]);

      assert.equal(typeof product.category.id, 'string');
      assert.ok(product.images.length >= 1);
      assert.equal(
        product.images.filter((image: { isPrimary: boolean }) => image.isPrimary)
          .length,
        1
      );
    }
  );

  // ---- Publication integrity at the database boundary ----

  await t.test('unverified product cannot be published', async () => {
    await assert.rejects(
      pool.query(
        "UPDATE products SET publication_status = 'published' WHERE id = 'ct-001'"
      ),
      /check constraint/
    );

    const row = await pool.query<{ publication_status: string }>(
      "SELECT publication_status FROM products WHERE id = 'ct-001'"
    );
    assert.equal(row.rows[0]?.publication_status, 'draft');
  });

  await t.test(
    'verified product without a primary image cannot be published',
    async () => {
      await pool.query(
        "UPDATE products SET verification_status = 'verified' WHERE id = 'av-002'"
      );

      const noImage = await pool.connect();
      try {
        await noImage.query('BEGIN');
        await noImage.query(
          "UPDATE products SET primary_image_id = NULL WHERE id = 'av-002'"
        );
        await assert.rejects(
          noImage.query(
            "UPDATE products SET publication_status = 'published' WHERE id = 'av-002'"
          ),
          /check constraint/
        );
      } finally {
        await noImage.query('ROLLBACK').catch(() => undefined);
        noImage.release();
      }

      const av2 = await pool.query<{
        publication_status: string;
        verification_status: string;
      }>(
        "SELECT publication_status, verification_status FROM products WHERE id = 'av-002'"
      );
      assert.equal(av2.rows[0]?.publication_status, 'draft');
      assert.equal(av2.rows[0]?.verification_status, 'verified');

      const av2Images = await pool.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM product_images WHERE product_id = 'av-002'"
      );
      assert.equal(av2Images.rows[0]?.n, 1, 'rollback must restore the image');
    }
  );

  await t.test(
    'verified product with a valid primary image can be published',
    async () => {
      await pool.query(
        "UPDATE products SET publication_status = 'published' WHERE id = 'av-002'"
      );

      const row = await pool.query<{ publication_status: string }>(
        "SELECT publication_status FROM products WHERE id = 'av-002'"
      );
      assert.equal(row.rows[0]?.publication_status, 'published');
    }
  );

  await t.test(
    'primary image cannot be removed from a published product',
    async () => {
      const removal = await pool.connect();
      try {
        await removal.query('BEGIN');
        await removal.query(
          "DELETE FROM product_images WHERE product_id = 'av-002'"
        );
        await assert.rejects(
          removal.query('COMMIT'),
          /products_primary_image_fk|foreign key/
        );
      } finally {
        await removal.query('ROLLBACK').catch(() => undefined);
        removal.release();
      }
    }
  );

  await t.test(
    'a rejected publication transaction leaves state unchanged',
    async () => {
      const row = await pool.query<{
        publication_status: string;
        primary_image_id: string | null;
      }>(
        "SELECT publication_status, primary_image_id FROM products WHERE id = 'av-002'"
      );
      assert.equal(row.rows[0]?.publication_status, 'published');
      assert.ok(row.rows[0]?.primary_image_id);

      const images = await pool.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM product_images WHERE product_id = 'av-002'"
      );
      assert.equal(images.rows[0]?.n, 1);
    }
  );

  await t.test('primary image can be replaced transactionally', async () => {
    const replacement = await pool.connect();
    try {
      await replacement.query('BEGIN');
      const old = await replacement.query<{ primary_image_id: string }>(
        "SELECT primary_image_id FROM products WHERE id = 'av-002'"
      );
      const inserted = await replacement.query<{ id: string }>(
        `INSERT INTO product_images (product_id, url, alt_text, sort_order)
         VALUES ('av-002', 'https://example.com/replaced.jpg', 'Replaced', 0)
         RETURNING id`
      );
      await replacement.query(
        "UPDATE products SET primary_image_id = $1 WHERE id = 'av-002'",
        [inserted.rows[0]?.id]
      );
      await replacement.query('DELETE FROM product_images WHERE id = $1', [
        old.rows[0]?.primary_image_id,
      ]);
      await replacement.query('COMMIT');
    } finally {
      replacement.release();
    }
  });

  await t.test('direct SQL cannot bypass the invariants', async () => {
    const image = await pool.query<{ id: string }>(
      "SELECT id FROM product_images WHERE product_id = 'ap-004' LIMIT 1"
    );

    await pool.query(
      "UPDATE products SET verification_status = 'verified', primary_image_id = NULL WHERE id = 'ap-004'"
    );

    await assert.rejects(
      pool.query(
        "UPDATE products SET publication_status = 'published' WHERE id = 'ap-004'"
      ),
      /check constraint/
    );

    await pool.query(
      "UPDATE products SET primary_image_id = $1 WHERE id = 'ap-004'",
      [image.rows[0]?.id]
    );
  });

  await t.test(
    'concurrent publication and image deletion cannot both commit',
    async () => {
      await pool.query(
        "UPDATE products SET publication_status = 'draft' WHERE id = 'av-002'"
      );

      const publisher = await pool.connect();
      const deleter = await pool.connect();
      try {
        await publisher.query('BEGIN');
        await publisher.query(
          "UPDATE products SET publication_status = 'published' WHERE id = 'av-002'"
        );
        await deleter.query('BEGIN');
        await deleter.query(
          "DELETE FROM product_images WHERE id = (SELECT primary_image_id FROM products WHERE id = 'av-002')"
        );
        await publisher.query('COMMIT');
        await assert.rejects(
          deleter.query('COMMIT'),
          /products_primary_image_fk|foreign key/
        );
      } finally {
        await deleter.query('ROLLBACK').catch(() => undefined);
        publisher.release();
        deleter.release();
      }
    }
  );
});
