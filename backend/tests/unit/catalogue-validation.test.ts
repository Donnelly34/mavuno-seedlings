import test from 'node:test';
import assert from 'node:assert/strict';

import {
  productInputSchema,
  publicProductQuerySchema,
} from '../../src/modules/catalogue/application/validation.js';

const valid = {
  id: 'test-001',
  name: 'Test Seedling',
  categoryId: 'avocados',
  botanicalName: 'Testus plantus',
  description: 'A structurally valid test product.',
  climateZones: ['Highland'],
  tags: ['grafted'],
  images: [
    {
      url: 'https://example.com/a.jpg',
      altText: 'Test seedling',
      sortOrder: 0,
      isPrimary: true,
    },
  ],
  publicationStatus: 'draft',
  verificationStatus: 'unverified',
};

test('accepts a structurally valid product', () => {
  assert.equal(productInputSchema.parse(valid).id, 'test-001');
});

test('rejects a product with no primary image', () => {
  assert.throws(
    () =>
      productInputSchema.parse({
        ...valid,
        images: [{ ...valid.images[0]!, isPrimary: false }],
      }),
    /Exactly one image must be primary/
  );
});

test('rejects a product with two primary images', () => {
  assert.throws(
    () =>
      productInputSchema.parse({
        ...valid,
        images: [
          { ...valid.images[0]!, isPrimary: true },
          { ...valid.images[0]!, url: 'https://example.com/b.jpg', isPrimary: true },
        ],
      }),
    /Exactly one image must be primary/
  );
});

test('rejects publication before verification', () => {
  assert.throws(
    () =>
      productInputSchema.parse({
        ...valid,
        publicationStatus: 'published',
      }),
    /cannot be published before it is verified/
  );
});

test('rejects non-catalogue fields such as price or stock', () => {
  assert.throws(() =>
    productInputSchema.parse({ ...valid, price: 100, stock: 5 })
  );
});

test('rejects an invalid identifier', () => {
  assert.throws(() => productInputSchema.parse({ ...valid, id: 'Invalid ID' }));
});

test('query schema rejects unknown parameters', () => {
  assert.throws(() =>
    publicProductQuerySchema.parse({ page: '1', unexpected: 'x' })
  );
});
