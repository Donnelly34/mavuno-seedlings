-- B1-R1C: publication integrity across tables.
--
-- The partial unique index guarantees AT MOST one primary image.
-- This deferred constraint trigger guarantees AT LEAST one primary image for
-- every PUBLISHED product, on every write path (application or direct SQL).
--
-- Deferred to COMMIT so that replacing an image (DELETE + INSERT in one
-- transaction) is valid. The product row is locked before the check so that
-- publication and image changes cannot both commit from stale snapshots
-- under READ COMMITTED.

CREATE OR REPLACE FUNCTION enforce_published_product_primary_image()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  target_product_id text;
  is_published boolean;
  primary_count integer;
BEGIN
  IF TG_TABLE_NAME = 'product_images' THEN
    target_product_id := COALESCE(NEW.product_id, OLD.product_id);
  ELSE
    target_product_id := NEW.id;
  END IF;

  SELECT (publication_status = 'published')
    INTO is_published
    FROM products
   WHERE id = target_product_id
     FOR UPDATE;

  IF NOT FOUND THEN
    -- The product was deleted in this transaction; nothing to enforce.
    RETURN NULL;
  END IF;

  IF is_published THEN
    SELECT count(*)
      INTO primary_count
      FROM product_images
     WHERE product_id = target_product_id
       AND is_primary;

    IF primary_count <> 1 THEN
      RAISE EXCEPTION
        'Published product % must have exactly one primary image (found %)',
        target_product_id, primary_count
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER products_publication_primary_image_check
  AFTER INSERT OR UPDATE ON products
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW
  EXECUTE FUNCTION enforce_published_product_primary_image();

CREATE CONSTRAINT TRIGGER product_images_publication_primary_image_check
  AFTER INSERT OR UPDATE OR DELETE ON product_images
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW
  EXECUTE FUNCTION enforce_published_product_primary_image();
