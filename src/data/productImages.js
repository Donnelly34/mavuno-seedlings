// Local product imagery for the static storefront.
//
// Vite fingerprints these files and prefixes them with the configured base
// path, so they resolve correctly on GitHub Pages. `src/data/products.js`
// remains the legacy data source (and the backend import source); this module
// is the presentation layer for photographs that actually exist locally.
//
// A product without an entry - or an image that fails to load - renders the
// branded fallback in ProductImage. Never fabricate a photograph for a variety.
const modules = import.meta.glob(
  '../assets/products/*.{jpg,jpeg,png,webp,avif}',
  { eager: true, query: '?url', import: 'default' }
);

const byProductId = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => [
    path.replace(/^.*\/([^/]+)\.[^.]+$/, '$1'),
    url,
  ])
);

/** @returns {string | null} bundled URL for a product photograph, if any. */
export function getProductImageUrl(productId) {
  return byProductId[productId] ?? null;
}

export const PRODUCT_IMAGE_IDS = Object.keys(byProductId);
