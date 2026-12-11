ALTER TABLE categories
  ADD COLUMN attribute_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD CONSTRAINT categories_attribute_schema_object
    CHECK (jsonb_typeof(attribute_schema) = 'object');

ALTER TABLE products
  ADD COLUMN attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD CONSTRAINT products_attributes_object
    CHECK (jsonb_typeof(attributes) = 'object');
