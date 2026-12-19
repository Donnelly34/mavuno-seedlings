// Transitional catalogue compatibility adapter.
//
// The canonical backend returns nested category objects and image arrays and
// does not own price, stock or ratings yet. Existing components consume the
// flat legacy shape. This adapter is the single place that converts one to
// the other.
//
// REMOVAL CRITERIA: delete this adapter (and migrate consumers) once Pricing
// and Inventory APIs exist and every catalogue consumer imports the canonical
// contract directly. Do not add new consumers of the legacy shape.
import { PRODUCTS as LEGACY_PRODUCTS } from '../data/products.js';

/**
 * @param {object} apiProduct canonical product from the backend
 * @returns {object} legacy-shaped product
 */
export function toLegacyProduct(apiProduct) {
  const legacy = LEGACY_PRODUCTS.find((item) => item.id === apiProduct.id);
  const images = Array.isArray(apiProduct.images) ? apiProduct.images : [];
  const primary = images.find((image) => image.isPrimary) ?? images[0];

  return {
    id: apiProduct.id,
    name: apiProduct.name,
    category: apiProduct.category?.id ?? apiProduct.categoryId,
    // Transitional: these remain frontend/legacy values until the Pricing and
    // Inventory modules are implemented. Never treat them as server truth.
    price: legacy?.price,
    stock: legacy?.stock ?? 0,
    rating: legacy?.rating ?? 0,
    reviewCount: legacy?.reviewCount ?? 0,
    botanicalName: apiProduct.botanicalName,
    description: apiProduct.description,
    growingGuide: apiProduct.growingGuide ?? '',
    heightAtDelivery: apiProduct.heightAtDelivery ?? '',
    climateZones: apiProduct.climateZones ?? [],
    tags: apiProduct.tags ?? [],
    image: primary?.url ?? legacy?.image,
  };
}

/**
 * @param {object[]} apiProducts
 * @returns {object[]}
 */
export function toLegacyProducts(apiProducts) {
  return apiProducts.map(toLegacyProduct);
}
