export type PublicationStatus =
  | 'draft'
  | 'in_review'
  | 'published'
  | 'archived';

export type VerificationStatus =
  | 'unverified'
  | 'in_review'
  | 'verified'
  | 'rejected';

export interface ProductImage {
  url: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface CategoryRef {
  id: string;
  label: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  category: CategoryRef;
  botanicalName: string;
  description: string;
  growingGuide: string | null;
  heightAtDelivery: string | null;
  climateZones: string[];
  tags: string[];
  images: ProductImage[];
  publicationStatus: PublicationStatus;
  verificationStatus: VerificationStatus;
  source: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  label: string;
  emoji: string | null;
  colorHex: string | null;
  sortOrder: number;
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  tag?: string;
  climateZone?: string;
  publicationStatus?: PublicationStatus;
  verificationStatus?: VerificationStatus;
  page: number;
  pageSize: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
}

export interface CategoryInput {
  id: string;
  label: string;
  emoji?: string | null | undefined;
  colorHex?: string | null | undefined;
  sortOrder?: number | undefined;
}

export interface CategoryUpdate {
  label?: string | undefined;
  emoji?: string | null | undefined;
  colorHex?: string | null | undefined;
  sortOrder?: number | undefined;
}
