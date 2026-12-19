import { z } from 'zod';

const identifier = z
  .string()
  .trim()
  .regex(/^[a-z0-9][a-z0-9-]{1,63}$/, 'must be a lowercase kebab-case identifier');

const tag = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be a lowercase kebab-case tag')
  .max(40);

const slug = z
  .string()
  .trim()
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be a lowercase kebab-case slug');

const publicationStatus = z.enum([
  'draft',
  'in_review',
  'published',
  'archived',
]);

const verificationStatus = z.enum([
  'unverified',
  'in_review',
  'verified',
  'rejected',
]);

export const imageInputSchema = z.object({
  url: z.url().max(2000),
  altText: z.string().trim().min(1).max(200),
  sortOrder: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export const productInputSchema = z
  .object({
    id: identifier,
    slug: slug.optional(),
    name: z.string().trim().min(1).max(120),
    categoryId: identifier,
    botanicalName: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(5000),
    growingGuide: z.string().trim().max(5000).nullable().optional(),
    heightAtDelivery: z.string().trim().max(100).nullable().optional(),
    climateZones: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
    tags: z.array(tag).max(20).default([]),
    images: z.array(imageInputSchema).min(1).max(10),
    publicationStatus: publicationStatus.default('draft'),
    verificationStatus: verificationStatus.default('unverified'),
    source: z.string().trim().max(100).nullable().optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const primaries = value.images.filter((image) => image.isPrimary).length;
    if (primaries !== 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['images'],
        message: 'Exactly one image must be primary.',
      });
    }

    const urls = new Set(value.images.map((image) => image.url));
    if (urls.size !== value.images.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['images'],
        message: 'Image URLs must be unique within a product.',
      });
    }

    if (
      value.publicationStatus === 'published' &&
      value.verificationStatus !== 'verified'
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['publicationStatus'],
        message: 'A product cannot be published before it is verified.',
      });
    }
  });

export const productUpdateSchema = z
  .object({
    slug: slug.optional(),
    name: z.string().trim().min(1).max(120).optional(),
    categoryId: identifier.optional(),
    botanicalName: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).max(5000).optional(),
    growingGuide: z.string().trim().max(5000).nullable().optional(),
    heightAtDelivery: z.string().trim().max(100).nullable().optional(),
    climateZones: z.array(z.string().trim().min(1).max(40)).max(6).optional(),
    tags: z.array(tag).max(20).optional(),
    images: z.array(imageInputSchema).min(1).max(10).optional(),
    publicationStatus: publicationStatus.optional(),
    verificationStatus: verificationStatus.optional(),
    source: z.string().trim().max(100).nullable().optional(),
  })
  .strict();

export const categoryInputSchema = z
  .object({
    id: identifier,
    label: z.string().trim().min(1).max(80),
    emoji: z.string().trim().max(8).nullable().optional(),
    colorHex: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'must be a 6-digit hex colour')
      .nullable()
      .optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .strict();

export const categoryUpdateSchema = z
  .object({
    label: z.string().trim().min(1).max(80).optional(),
    emoji: z.string().trim().max(8).nullable().optional(),
    colorHex: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'must be a 6-digit hex colour')
      .nullable()
      .optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .strict();

export const publicProductQuerySchema = z
  .object({
    category: identifier.optional(),
    q: z.string().trim().max(100).optional(),
    tag: tag.optional(),
    zone: z.string().trim().max(40).optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const adminProductQuerySchema = publicProductQuerySchema.extend({
  publicationStatus: publicationStatus.optional(),
  verificationStatus: verificationStatus.optional(),
});

export const idParamSchema = z.object({ id: identifier }).strict();

export const publicationBodySchema = z
  .object({ status: publicationStatus })
  .strict();

export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type CategoryInputParsed = z.infer<typeof categoryInputSchema>;
export type PublicProductQuery = z.infer<typeof publicProductQuerySchema>;
export type AdminProductQuery = z.infer<typeof adminProductQuerySchema>;
