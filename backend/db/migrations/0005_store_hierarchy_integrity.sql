CREATE OR REPLACE FUNCTION validate_store_parent_vendor()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  parent_vendor UUID;
BEGIN
  IF NEW.parent_store_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT vendor_id INTO parent_vendor
    FROM stores
   WHERE id = NEW.parent_store_id;

  IF parent_vendor IS NULL OR parent_vendor <> NEW.vendor_id THEN
    RAISE EXCEPTION 'A sub-store parent must belong to the same vendor'
      USING ERRCODE = '23514', CONSTRAINT = 'stores_parent_vendor_match';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER stores_parent_vendor_match
  BEFORE INSERT OR UPDATE OF vendor_id, parent_store_id ON stores
  FOR EACH ROW EXECUTE FUNCTION validate_store_parent_vendor();
