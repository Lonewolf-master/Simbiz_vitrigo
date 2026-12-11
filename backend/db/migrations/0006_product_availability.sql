ALTER TABLE products
  ADD COLUMN availability TEXT NOT NULL DEFAULT 'in_stock',
  ADD CONSTRAINT products_availability_allowed
    CHECK (availability IN ('in_stock', 'out_of_stock', 'pre_order', 'discontinued'));

CREATE INDEX products_public_availability
  ON products (availability, created_at)
  WHERE is_published = TRUE;
