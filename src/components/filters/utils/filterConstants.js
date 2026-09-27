import { PRODUCTS } from '../../../data/products';

/**
 * ==========================================================
 * Filter Constants
 * ----------------------------------------------------------
 * Derived once from the product catalogue.
 *
 * Components consume these values instead of recalculating
 * them every render.
 * ==========================================================
 */

export const ALL_ZONES = [
  ...new Set(
    PRODUCTS.flatMap((product) => product.climateZones)
  ),
].sort();

export const ALL_TAGS = [
  ...new Set(
    PRODUCTS.flatMap((product) => product.tags)
  ),
].sort();

export const MIN_PRODUCT_PRICE = Math.min(
  ...PRODUCTS.map((product) => product.price)
);

export const MAX_PRODUCT_PRICE = Math.max(
  ...PRODUCTS.map((product) => product.price)
);

export const CATEGORY_COUNTS = PRODUCTS.reduce(
  (counts, product) => {
    counts[product.category] =
      (counts[product.category] || 0) + 1;

    return counts;
  },
  {}
);