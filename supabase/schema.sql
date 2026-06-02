-- ============================================================
-- VERDU STORE — Database Schema
-- PostgreSQL / Supabase
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('customer', 'store_owner', 'admin');
CREATE TYPE order_status AS ENUM (
  'pending', 'confirmed', 'preparing', 'ready',
  'out_for_delivery', 'delivered', 'cancelled'
);
CREATE TYPE payment_status AS ENUM (
  'pending', 'approved', 'rejected', 'cancelled', 'refunded'
);
CREATE TYPE delivery_type AS ENUM ('delivery', 'pickup');

-- ============================================================
-- PROFILES
-- ============================================================

CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT,
  avatar_url  TEXT,
  phone       TEXT,
  role        user_role NOT NULL DEFAULT 'customer',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);

-- ============================================================
-- STORES
-- ============================================================

CREATE TABLE stores (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id                    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name                        TEXT NOT NULL,
  slug                        TEXT NOT NULL UNIQUE,
  description                 TEXT,
  logo_url                    TEXT,
  cover_url                   TEXT,
  address                     TEXT NOT NULL,
  city                        TEXT NOT NULL,
  state                       TEXT NOT NULL DEFAULT 'Buenos Aires',
  zip_code                    TEXT,
  phone                       TEXT,
  email                       TEXT,
  website                     TEXT,
  lat                         NUMERIC(10, 8) NOT NULL,
  lng                         NUMERIC(11, 8) NOT NULL,
  delivery_radius_km          NUMERIC(5, 2) NOT NULL DEFAULT 5.0,
  estimated_delivery_minutes  INTEGER NOT NULL DEFAULT 30,
  minimum_order               NUMERIC(10, 2) NOT NULL DEFAULT 0,
  delivery_fee                NUMERIC(10, 2) NOT NULL DEFAULT 0,
  free_delivery_threshold     NUMERIC(10, 2),
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  is_approved                 BOOLEAN NOT NULL DEFAULT FALSE,
  rating                      NUMERIC(3, 2) NOT NULL DEFAULT 0,
  total_orders                INTEGER NOT NULL DEFAULT 0,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stores_owner ON stores(owner_id);
CREATE INDEX idx_stores_slug ON stores(slug);
CREATE INDEX idx_stores_lat_lng ON stores(lat, lng);
CREATE INDEX idx_stores_active_approved ON stores(is_active, is_approved);

-- ============================================================
-- STORE HOURS
-- ============================================================

CREATE TABLE store_hours (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id     UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  opens_at     TIME NOT NULL DEFAULT '08:00',
  closes_at    TIME NOT NULL DEFAULT '20:00',
  is_closed    BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (store_id, day_of_week)
);

CREATE INDEX idx_store_hours_store ON store_hours(store_id);

-- ============================================================
-- PRODUCT CATEGORIES
-- ============================================================

CREATE TABLE product_categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (store_id, slug)
);

CREATE INDEX idx_categories_store ON product_categories(store_id);

-- ============================================================
-- PRODUCTS
-- ============================================================

CREATE TABLE products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id     UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  category_id  UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  description  TEXT,
  image_url    TEXT NOT NULL,
  price        NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  unit         TEXT NOT NULL DEFAULT 'kg',
  stock        INTEGER CHECK (stock >= 0),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_store ON products(store_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_products_featured ON products(is_featured);

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE orders (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id            UUID NOT NULL REFERENCES profiles(id),
  store_id               UUID NOT NULL REFERENCES stores(id),
  status                 order_status NOT NULL DEFAULT 'pending',
  delivery_type          delivery_type NOT NULL,
  delivery_address       TEXT,
  delivery_lat           NUMERIC(10, 8),
  delivery_lng           NUMERIC(11, 8),
  subtotal               NUMERIC(10, 2) NOT NULL,
  delivery_fee           NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total                  NUMERIC(10, 2) NOT NULL,
  notes                  TEXT,
  estimated_delivery_at  TIMESTAMPTZ,
  delivered_at           TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_store ON orders(store_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- ============================================================
-- ORDER ITEMS
-- ============================================================

CREATE TABLE order_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id        UUID NOT NULL REFERENCES products(id),
  product_name      TEXT NOT NULL,
  product_image_url TEXT NOT NULL,
  unit              TEXT NOT NULL,
  quantity          INTEGER NOT NULL CHECK (quantity > 0),
  unit_price        NUMERIC(10, 2) NOT NULL,
  total_price       NUMERIC(10, 2) NOT NULL
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- ============================================================
-- PAYMENTS
-- ============================================================

CREATE TABLE payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  mp_payment_id     TEXT UNIQUE,
  mp_preference_id  TEXT,
  status            payment_status NOT NULL DEFAULT 'pending',
  payment_method    TEXT,
  amount            NUMERIC(10, 2) NOT NULL,
  currency          CHAR(3) NOT NULL DEFAULT 'ARS',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_mp_id ON payments(mp_payment_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================================
-- FAVORITES
-- ============================================================

CREATE TABLE favorites (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  store_id   UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, store_id)
);

CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_store ON favorites(store_id);

-- ============================================================
-- REVIEWS
-- ============================================================

CREATE TABLE reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
  customer_id UUID NOT NULL REFERENCES profiles(id),
  store_id    UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_store ON reviews(store_id);
CREATE INDEX idx_reviews_customer ON reviews(customer_id);

-- ============================================================
-- DELIVERY ZONES
-- ============================================================

CREATE TABLE delivery_zones (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id           UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name               TEXT NOT NULL,
  radius_km          NUMERIC(5, 2) NOT NULL,
  delivery_fee       NUMERIC(10, 2) NOT NULL DEFAULT 0,
  estimated_minutes  INTEGER NOT NULL DEFAULT 30,
  is_active          BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_delivery_zones_store ON delivery_zones(store_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  data       JSONB,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- ============================================================
-- AUDIT LOGS
-- ============================================================

CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES profiles(id),
  action      TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  record_id   UUID,
  old_data    JSONB,
  new_data    JSONB,
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_stores_updated_at
  BEFORE UPDATE ON stores FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_orders_updated_at
  BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_payments_updated_at
  BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')::user_role
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Update store rating after review
CREATE OR REPLACE FUNCTION update_store_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE stores
  SET
    rating = (
      SELECT ROUND(AVG(rating)::NUMERIC, 2)
      FROM reviews
      WHERE store_id = NEW.store_id
    ),
    total_orders = (
      SELECT COUNT(*)
      FROM orders
      WHERE store_id = NEW.store_id AND status = 'delivered'
    )
  WHERE id = NEW.store_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_store_rating
  AFTER INSERT ON reviews FOR EACH ROW EXECUTE FUNCTION update_store_rating();

-- ============================================================
-- NEARBY STORES FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION get_nearby_stores(
  user_lat NUMERIC,
  user_lng NUMERIC,
  radius_km NUMERIC DEFAULT 15
)
RETURNS TABLE (
  id                          UUID,
  name                        TEXT,
  slug                        TEXT,
  logo_url                    TEXT,
  cover_url                   TEXT,
  description                 TEXT,
  address                     TEXT,
  city                        TEXT,
  lat                         NUMERIC,
  lng                         NUMERIC,
  distance_km                 NUMERIC,
  rating                      NUMERIC,
  total_orders                INTEGER,
  delivery_fee                NUMERIC,
  estimated_delivery_minutes  INTEGER,
  minimum_order               NUMERIC,
  free_delivery_threshold     NUMERIC,
  is_active                   BOOLEAN,
  is_approved                 BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    s.id,
    s.name,
    s.slug,
    s.logo_url,
    s.cover_url,
    s.description,
    s.address,
    s.city,
    s.lat,
    s.lng,
    ROUND(
      (6371 * acos(
        LEAST(1.0, cos(radians(user_lat)) * cos(radians(s.lat))
        * cos(radians(s.lng) - radians(user_lng))
        + sin(radians(user_lat)) * sin(radians(s.lat))
      ))
    )::NUMERIC, 2
    ) AS distance_km,
    s.rating,
    s.total_orders,
    s.delivery_fee,
    s.estimated_delivery_minutes,
    s.minimum_order,
    s.free_delivery_threshold,
    s.is_active,
    s.is_approved
  FROM stores s
  WHERE
    s.is_active = TRUE
    AND s.is_approved = TRUE
    AND (
      6371 * acos(
        LEAST(1.0, cos(radians(user_lat)) * cos(radians(s.lat))
        * cos(radians(s.lng) - radians(user_lng))
        + sin(radians(user_lat)) * sin(radians(s.lat))
      )
    ) <= radius_km
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_public_read" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_own_write" ON profiles FOR ALL USING (auth.uid() = id);

-- Stores policies
CREATE POLICY "stores_public_read" ON stores FOR SELECT USING (is_approved = TRUE AND is_active = TRUE);
CREATE POLICY "stores_owner_all" ON stores FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "stores_admin_all" ON stores FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Store hours public read
CREATE POLICY "store_hours_public_read" ON store_hours FOR SELECT USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND is_approved = TRUE AND is_active = TRUE)
);
CREATE POLICY "store_hours_owner_write" ON store_hours FOR ALL USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- Product categories public read
CREATE POLICY "categories_public_read" ON product_categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "categories_owner_write" ON product_categories FOR ALL USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- Products
CREATE POLICY "products_public_read" ON products FOR SELECT USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND is_approved = TRUE AND is_active = TRUE)
);
CREATE POLICY "products_owner_write" ON products FOR ALL USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- Orders
CREATE POLICY "orders_customer_read" ON orders FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "orders_store_read" ON orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);
CREATE POLICY "orders_customer_insert" ON orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "orders_store_update" ON orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);
CREATE POLICY "orders_admin_all" ON orders FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Order items
CREATE POLICY "order_items_read" ON order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders
    WHERE id = order_id AND (
      customer_id = auth.uid()
      OR EXISTS (SELECT 1 FROM stores WHERE id = orders.store_id AND owner_id = auth.uid())
    )
  )
);
CREATE POLICY "order_items_insert" ON order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND customer_id = auth.uid())
);

-- Payments
CREATE POLICY "payments_customer_read" ON payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_id AND customer_id = auth.uid())
);
CREATE POLICY "payments_service_write" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Favorites
CREATE POLICY "favorites_own" ON favorites FOR ALL USING (auth.uid() = user_id);

-- Reviews
CREATE POLICY "reviews_public_read" ON reviews FOR SELECT USING (true);
CREATE POLICY "reviews_customer_insert" ON reviews FOR INSERT WITH CHECK (auth.uid() = customer_id);

-- Delivery zones
CREATE POLICY "delivery_zones_public_read" ON delivery_zones FOR SELECT USING (is_active = TRUE);
CREATE POLICY "delivery_zones_owner_write" ON delivery_zones FOR ALL USING (
  EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
);

-- Notifications
CREATE POLICY "notifications_own" ON notifications FOR ALL USING (auth.uid() = user_id);

-- Audit logs admin only
CREATE POLICY "audit_logs_admin" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('products', 'products', true),
  ('stores', 'stores', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "products_storage_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'products');

CREATE POLICY "products_storage_auth_write" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'products' AND auth.role() = 'authenticated');

CREATE POLICY "products_storage_owner_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'products' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "stores_storage_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'stores');

CREATE POLICY "stores_storage_auth_write" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'stores' AND auth.role() = 'authenticated');
