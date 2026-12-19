import type {
  Category,
  CategoryInput,
  CategoryUpdate,
  Product,
  ProductFilters,
  ProductPage,
  PublicationStatus,
} from './product.js';

/** Minimal actor identity for catalogue audit events (auth arrives in B2). */
export interface CatalogueActor {
  type: string;
  id: string | null;
}

/** Persistence port. Infrastructure implements it; the service depends on it. */
export interface CatalogueRepository {
  listProducts(filters: ProductFilters): Promise<ProductPage>;
  findProductById(id: string): Promise<Product | null>;
  createProduct(
    input: ProductCreateData,
    actor: CatalogueActor
  ): Promise<Product>;
  updateProduct(
    id: string,
    input: ProductUpdateData,
    actor: CatalogueActor
  ): Promise<Product | null>;
  setPublicationStatus(
    id: string,
    status: PublicationStatus,
    actor: CatalogueActor
  ): Promise<Product | null>;

  listCategories(): Promise<Category[]>;
  findCategoryById(id: string): Promise<Category | null>;
  createCategory(input: CategoryInput, actor: CatalogueActor): Promise<Category>;
  updateCategory(
    id: string,
    input: CategoryUpdate,
    actor: CatalogueActor
  ): Promise<Category | null>;
}

export interface ProductCreateData {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  botanicalName: string;
  description: string;
  growingGuide: string | null;
  heightAtDelivery: string | null;
  climateZones: string[];
  tags: string[];
  images: Array<{
    url: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
  }>;
  publicationStatus: PublicationStatus;
  verificationStatus: Product['verificationStatus'];
  source: string | null;
}

export type ProductUpdateData = {
  [K in keyof Omit<ProductCreateData, 'id'>]?:
    | Omit<ProductCreateData, 'id'>[K]
    | undefined;
};
