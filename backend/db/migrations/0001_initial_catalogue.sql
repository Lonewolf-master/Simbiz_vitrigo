CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT,
  auth_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT users_auth_requires_password CHECK (auth_enabled = FALSE OR password_hash IS NOT NULL)
);

CREATE TABLE vendor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  display_name TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE RESTRICT,
  parent_store_id UUID REFERENCES stores(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX stores_one_main_per_vendor
  ON stores (vendor_id)
  WHERE parent_store_id IS NULL;

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demo_key TEXT UNIQUE,
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_amount BIGINT NOT NULL CHECK (price_amount >= 0),
  currency CHAR(3) NOT NULL,
  image_url TEXT NOT NULL,
  media_provider TEXT NOT NULL DEFAULT 'external-demo' CHECK (media_provider IN ('cloudinary', 'external-demo')),
  media_public_id TEXT,
  tag TEXT NOT NULL,
  CONSTRAINT products_media_reference_valid CHECK (
    (media_provider = 'external-demo' AND media_public_id IS NULL)
    OR (media_provider = 'cloudinary' AND media_public_id IS NOT NULL)
  ),
  demo_rating NUMERIC(2,1) NOT NULL CHECK (demo_rating >= 0 AND demo_rating <= 5),
  demo_review_count INTEGER NOT NULL CHECK (demo_review_count >= 0),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX products_catalogue_category_price
  ON products (category_id, price_amount)
  WHERE is_published = TRUE;
CREATE INDEX products_store_id ON products (store_id);
CREATE INDEX products_search_text ON products USING GIN (
  to_tsvector('simple', name || ' ' || description)
);
