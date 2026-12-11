ALTER TABLE categories
  ADD CONSTRAINT categories_slug_nonempty CHECK (length(btrim(slug)) > 0),
  ADD CONSTRAINT categories_name_nonempty CHECK (length(btrim(name)) > 0);

ALTER TABLE stores
  ADD CONSTRAINT stores_slug_nonempty CHECK (length(btrim(slug)) > 0),
  ADD CONSTRAINT stores_name_nonempty CHECK (length(btrim(name)) > 0),
  ADD CONSTRAINT stores_city_nonempty CHECK (length(btrim(city)) > 0);

ALTER TABLE products
  ADD CONSTRAINT products_name_nonempty CHECK (length(btrim(name)) > 0),
  ADD CONSTRAINT products_currency_uppercase CHECK (currency = upper(currency));

ALTER TABLE product_variants
  ADD CONSTRAINT product_variants_name_nonempty CHECK (length(btrim(name)) > 0),
  ADD CONSTRAINT product_variants_currency_uppercase CHECK (currency IS NULL OR currency = upper(currency));
