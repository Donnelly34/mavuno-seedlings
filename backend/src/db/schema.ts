/**
 * Canonical Drizzle schema.
 *
 * B0 defined no business tables. B1 adds the Catalogue tables. Pricing,
 * Inventory, Identity and Orders arrive in later milestones and must not be
 * added here speculatively.
 */
export * from '../modules/catalogue/infrastructure/schema.js';
export * from '../modules/identity/infrastructure/schema.js';
