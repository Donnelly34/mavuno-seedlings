import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';

function frontendModuleUrl(relativePath: string): string {
  return pathToFileURL(fileURLToPath(new URL(relativePath, import.meta.url))).href;
}

const { PRODUCTS } = (await import(
  frontendModuleUrl('../../../src/data/products.js')
)) as { PRODUCTS: Array<Record<string, unknown>> };

const { toLegacyProduct } = (await import(
  frontendModuleUrl('../../../src/domain/catalogueAdapter.js')
)) as { toLegacyProduct: (product: unknown) => Record<string, unknown> };

const legacyHass = PRODUCTS.find((product) => product.id === 'av-001');

test('maps a canonical product to the legacy consumer shape', () => {
  const result = toLegacyProduct({
    id: 'av-001',
    name: 'Hass Avocado (API)',
    category: { id: 'avocados', label: 'Avocados' },
    categoryId: 'avocados',
    botanicalName: 'Persea americana',
    description: 'API description',
    growingGuide: null,
    heightAtDelivery: null,
    climateZones: ['Highland'],
    tags: ['grafted'],
    images: [
      { url: 'https://example.com/primary.jpg', altText: 'x', sortOrder: 0, isPrimary: true },
    ],
    publicationStatus: 'published',
    verificationStatus: 'verified',
  });

  assert.equal(result.id, 'av-001');
  assert.equal(result.category, 'avocados');
  assert.equal(result.image, 'https://example.com/primary.jpg');
  assert.equal(result.growingGuide, '');
  assert.equal(result.price, legacyHass?.price);
  assert.equal(result.stock, legacyHass?.stock);
  assert.equal(result.rating, legacyHass?.rating);
  assert.equal(result.reviewCount, legacyHass?.reviewCount);
});

test('handles a product with no legacy counterpart', () => {
  const result = toLegacyProduct({
    id: 'new-999',
    name: 'New Product',
    categoryId: 'tropical',
    botanicalName: 'Newus plantus',
    description: 'No legacy record',
    growingGuide: 'Guide',
    heightAtDelivery: '10cm',
    climateZones: [],
    tags: [],
    images: [],
  });

  assert.equal(result.category, 'tropical');
  assert.equal(result.price, undefined);
  assert.equal(result.stock, 0);
  assert.equal(result.rating, 0);
  assert.equal(result.reviewCount, 0);
  assert.equal(result.image, undefined);
});
