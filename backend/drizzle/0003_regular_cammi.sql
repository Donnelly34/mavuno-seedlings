-- B1-R1C follow-up: structural primary-image integrity.
--
-- The deferred-trigger approach from 0002 could not prevent a write-skew race
-- between concurrent publication and image deletion under READ COMMITTED.
-- This migration replaces it with a composite foreign key plus CHECK, which
-- makes the invariant structural:
--   * products.primary_image_id references an image that belongs to the product
--   * deleting a referenced image fails (deferred NO ACTION)
--   * a published product must have a primary image
--
-- Forward-only. If an existing published product has no primary image, the
-- CHECK will fail the migration rather than create an invalid catalog.

ALTER TABLE "products" ADD COLUMN "primary_image_id" uuid;--> statement-breakpoint

UPDATE "products" p
   SET "primary_image_id" = (
     SELECT pi."id"
       FROM "product_images" pi
      WHERE pi."product_id" = p."id"
      ORDER BY pi."sort_order", pi."id"
      LIMIT 1
   );--> statement-breakpoint

CREATE UNIQUE INDEX "product_images_product_id_id_unique"
  ON "product_images" USING btree ("product_id", "id");--> statement-breakpoint

ALTER TABLE "products"
  ADD CONSTRAINT "products_primary_image_fk"
  FOREIGN KEY ("id", "primary_image_id")
  REFERENCES "public"."product_images" ("product_id", "id")
  ON DELETE NO ACTION
  DEFERRABLE INITIALLY DEFERRED;--> statement-breakpoint

ALTER TABLE "products"
  ADD CONSTRAINT "products_published_requires_primary_image"
  CHECK ("products"."publication_status" <> 'published'
         OR "products"."primary_image_id" IS NOT NULL);--> statement-breakpoint

DROP TRIGGER IF EXISTS "products_publication_primary_image_check" ON "products";--> statement-breakpoint
DROP TRIGGER IF EXISTS "product_images_publication_primary_image_check" ON "product_images";--> statement-breakpoint
DROP FUNCTION IF EXISTS "enforce_published_product_primary_image"();--> statement-breakpoint

DROP INDEX "product_images_one_primary";--> statement-breakpoint

ALTER TABLE "product_images" DROP COLUMN "is_primary";
