-- Pilot/core domain extensions. These tables establish persistence boundaries only;
-- no social, account, review, variant, or upload API is exposed in this release.

CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku TEXT,
  name TEXT NOT NULL,
  attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  price_amount BIGINT CHECK (price_amount IS NULL OR price_amount >= 0),
  currency CHAR(3),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT product_variants_price_currency_pair CHECK (
    (price_amount IS NULL AND currency IS NULL) OR
    (price_amount IS NOT NULL AND currency IS NOT NULL)
  ),
  CONSTRAINT product_variants_attributes_object CHECK (jsonb_typeof(attributes) = 'object')
);
CREATE UNIQUE INDEX product_variants_product_sku_unique ON product_variants (product_id, sku) WHERE sku IS NOT NULL;
CREATE INDEX product_variants_product_active ON product_variants (product_id, is_active);

CREATE TABLE product_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL CHECK (provider IN ('cloudinary', 'external-demo')),
  public_id TEXT,
  url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT product_media_provider_reference CHECK (
    (provider = 'external-demo' AND public_id IS NULL) OR
    (provider = 'cloudinary' AND public_id IS NOT NULL)
  )
);
CREATE UNIQUE INDEX product_media_cloudinary_public_id_unique ON product_media (public_id) WHERE public_id IS NOT NULL;
CREATE UNIQUE INDEX product_media_one_primary_per_product ON product_media (product_id) WHERE is_primary = TRUE;
CREATE INDEX product_media_product_order ON product_media (product_id, sort_order, id);

CREATE TABLE user_follows (
  follower_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  followed_vendor_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_user_id, followed_vendor_id)
);
CREATE INDEX user_follows_vendor ON user_follows (followed_vendor_id, created_at DESC);

CREATE TABLE saved_products (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);
CREATE INDEX saved_products_user_recent ON saved_products (user_id, created_at DESC);

CREATE TABLE product_likes (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);
CREATE INDEX product_likes_product ON product_likes (product_id, created_at DESC);

CREATE TABLE product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  author_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, author_user_id)
);
CREATE INDEX product_reviews_public ON product_reviews (product_id, created_at DESC) WHERE status = 'published';
CREATE INDEX product_reviews_moderation ON product_reviews (status, created_at) WHERE status = 'pending';
