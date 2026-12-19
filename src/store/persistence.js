// src/store/persistence.js

import { createJSONStorage } from 'zustand/middleware';

import { PRODUCTS } from '../data/products.js';

const productById = new Map(
  PRODUCTS.map((product) => [product.id, product])
);

/**
 * Reads from the new storage key first.
 * Falls back to the legacy key when the new key is absent
 * or contains invalid JSON.
 *
 * Writes and removals only affect the new storage key.
 *
 * NOTE: persisted state stores product IDs and quantities, never whole
 * product objects. Product content (price, stock, image) changes between
 * deployments; re-resolving IDs against the current catalogue prevents a
 * stale saved object from silently overriding fresh data. Unknown IDs are
 * dropped rather than shown as broken entries.
 */
export function createVersionedStorage(legacyName) {
  return createJSONStorage(() => ({
    getItem(name) {
      if (typeof localStorage === 'undefined') return null;

      const currentValue = localStorage.getItem(name);

      if (currentValue !== null) {
        try {
          const parsed = JSON.parse(currentValue);

          if (
            parsed &&
            typeof parsed === 'object' &&
            Number.isInteger(parsed.version) &&
            parsed.state &&
            typeof parsed.state === 'object' &&
            !Array.isArray(parsed.state) &&
            Array.isArray(parsed.state.items)
          ) {
            return currentValue;
          }
        } catch {
          // Fall back to the legacy entry.
        }
      }

      return localStorage.getItem(legacyName);
    },

    setItem(name, value) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(name, value);
      }
    },

    removeItem(name) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(name);
      }
    },
  }));
}

/**
 * Resolves a saved product reference against the current catalogue.
 */
function resolveProductId(entry) {
  if (typeof entry === 'string') {
    return entry;
  }

  return entry?.productId ?? entry?.product?.id ?? entry?.id ?? null;
}

/**
 * Normalizes a quantity into a positive integer.
 */
function normalizeQuantity(quantity) {
  if (
    typeof quantity !== 'number' ||
    !Number.isFinite(quantity) ||
    quantity < 1
  ) {
    return 1;
  }

  return Math.min(
    Math.floor(quantity),
    Number.MAX_SAFE_INTEGER
  );
}

/**
 * Reconstructs cart entries from either legacy runtime objects
 * or the new product-ID persistence format.
 *
 * Duplicate product IDs are combined.
 * Unknown products are discarded.
 */
export function normalizeCartItems(items) {
  if (!Array.isArray(items)) return [];

  const normalized = new Map();

  for (const entry of items) {
    const productId = resolveProductId(entry);
    const product = productById.get(productId);

    if (!product) continue;

    const quantity = normalizeQuantity(entry?.quantity);
    const existing = normalized.get(productId);

    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + quantity,
        Number.MAX_SAFE_INTEGER
      );
    } else {
      normalized.set(productId, {
        product,
        quantity,
      });
    }
  }

  return Array.from(normalized.values());
}

/**
 * Reconstructs wishlist entries from saved product references.
 * Unknown products and duplicate IDs are discarded.
 */
export function normalizeWishlistItems(items) {
  if (!Array.isArray(items)) return [];

  const seen = new Set();
  const normalized = [];

  for (const entry of items) {
    const productId = resolveProductId(entry);
    const product = productById.get(productId);

    if (!product || seen.has(productId)) continue;

    seen.add(productId);
    normalized.push(product);
  }

  return normalized;
}

/**
 * Converts runtime cart state into the compact persisted format.
 */
export function persistCartItems(items) {
  return normalizeCartItems(items).map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
  }));
}

/**
 * Converts runtime wishlist state into product IDs.
 */
export function persistWishlistItems(items) {
  return normalizeWishlistItems(items).map((product) => product.id);
}