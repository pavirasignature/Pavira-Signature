-- Phase 5 / Phase D: Production Performance Indexes (Additive & Non-Destructive)
-- Safe to run on live PostgreSQL/Supabase without locking writes where CONCURRENTLY is used,
-- or inside migration runner via standard IF NOT EXISTS clauses.

-- 1. Storefront product listing & active sorting
CREATE INDEX IF NOT EXISTS idx_products_active_created_at
  ON products ("isActive", created_at DESC);

CREATE INDEX IF NOT EXISTS idx_products_featured_active
  ON products (created_at DESC)
  WHERE "isActive" = true AND featured = true;

CREATE INDEX IF NOT EXISTS idx_products_trending_active
  ON products (created_at DESC)
  WHERE "isActive" = true AND trending = true;

CREATE INDEX IF NOT EXISTS idx_products_bestseller_active
  ON products (created_at DESC)
  WHERE "isActive" = true AND "bestSeller" = true;

CREATE INDEX IF NOT EXISTS idx_products_slug_lower
  ON products (LOWER(slug));

-- 2. Categories slug lookup optimization
CREATE INDEX IF NOT EXISTS idx_categories_slug_lower
  ON categories (LOWER(slug));

-- 3. Order lookup & payment webhook / refund matching
CREATE INDEX IF NOT EXISTS idx_orders_status_created_at
  ON orders ("orderStatus", created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_payment_id_lookup
  ON orders (("paymentInfo"->>'paymentId'))
  WHERE ("paymentInfo"->>'paymentId') IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_orders_idempotency_lookup
  ON orders (("paymentInfo"->>'idempotencyKey'))
  WHERE ("paymentInfo"->>'idempotencyKey') IS NOT NULL;

-- 4. User authentication & lookup indexes
CREATE INDEX IF NOT EXISTS idx_users_google_id
  ON users ("googleId")
  WHERE "googleId" IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_users_reset_token
  ON users ("resetPasswordToken")
  WHERE "resetPasswordToken" IS NOT NULL;

-- 5. Wishlist user index
CREATE INDEX IF NOT EXISTS idx_wishlists_user
  ON wishlists ("user");
