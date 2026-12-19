import type { Product } from '../domain/product.js';

/**
 * Public catalogue contract.
 *
 * This is an explicit allowlist. Internal fields (source, sortOrder,
 * publication/verification status, timestamps) must never be added without a
 * deliberate public-contract decision. Pricing, stock and ratings belong to
 * other modules and are not exposed here.
 */
export interface PublicProductImageDto {
  url: string;
  altText: string;
  isPrimary: boolean;
}

export interface PublicProductDto {
  id: string;
  name: string;
  category: { id: string; label: string };
  botanicalName: string;
  description: string;
  growingGuide: string | null;
  heightAtDelivery: string | null;
  climateZones: string[];
  tags: string[];
  images: PublicProductImageDto[];
}

export interface PublicProductPage {
  items: PublicProductDto[];
  total: number;
}

export function toPublicProduct(product: Product): PublicProductDto {
  return {
    id: product.id,
    name: product.name,
    category: { id: product.category.id, label: product.category.label },
    botanicalName: product.botanicalName,
    description: product.description,
    growingGuide: product.growingGuide,
    heightAtDelivery: product.heightAtDelivery,
    climateZones: product.climateZones,
    tags: product.tags,
    images: product.images.map((image) => ({
      url: image.url,
      altText: image.altText,
      isPrimary: image.isPrimary,
    })),
  };
}
