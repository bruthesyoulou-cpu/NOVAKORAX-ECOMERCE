-- =========================================================================
-- SQL Migration: 38_vendor_lifecycle_master.sql
-- Module: Cycle Marchand Complet, SAS Validation Admin & Quotas Abonnements
-- =========================================================================

BEGIN;

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLE SHOPS ENRICHIE
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    shop_name TEXT,
    slug TEXT UNIQUE,
    description TEXT,
    logo_url TEXT,
    banner_url TEXT,
    address TEXT,
    pickup_address TEXT,
    phone TEXT,
    subscription_tier TEXT DEFAULT 'Particulier' CHECK (subscription_tier IN ('Particulier', 'Basic', 'Pro Business', 'Premium Collector')),
    kyc_documents JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected', 'suspended')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'Particulier';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS kyc_documents JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- 3. TABLE SHOP_SUBSCRIPTIONS (Souscriptions Vendeurs)
CREATE TABLE IF NOT EXISTS public.shop_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tier TEXT CHECK (tier IN ('Particulier', 'Basic', 'Pro Business', 'Premium Collector')),
    amount_fcfa NUMERIC(12, 2) DEFAULT 0.00,
    payment_method TEXT CHECK (payment_method IN ('wave', 'orange_money', 'free_money', 'free_tier')),
    fht_donation_fcfa NUMERIC(12, 2) DEFAULT 0.00,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'pending', 'expired')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABLE PRODUCTS & PRODUCT_VARIANTS
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    name TEXT,
    description TEXT,
    price_fcfa NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    price NUMERIC(12, 2) DEFAULT 0.00,
    stock INT DEFAULT 0,
    category TEXT DEFAULT 'Textile',
    is_ar_enabled BOOLEAN DEFAULT FALSE,
    is_3d_ar_compatible BOOLEAN DEFAULT FALSE,
    nfc_tag_id TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    size TEXT CHECK (size IN ('S', 'M', 'L', 'XL', 'XXL', 'UNIQUE')),
    color TEXT,
    stock_quantity INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_shops_user_id ON public.shops(user_id);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops(status);
CREATE INDEX IF NOT EXISTS idx_shop_subscriptions_shop_id ON public.shop_subscriptions(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);

-- 6. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view active shops" ON public.shops;
CREATE POLICY "Public view active shops" ON public.shops FOR SELECT USING (status = 'active' OR auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage own shop" ON public.shops;
CREATE POLICY "Vendors manage own shop" ON public.shops FOR ALL USING (auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid())) WITH CHECK (auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage subscriptions" ON public.shop_subscriptions;
CREATE POLICY "Vendors manage subscriptions" ON public.shop_subscriptions FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (is_active = true OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage products" ON public.products;
CREATE POLICY "Vendors manage products" ON public.products FOR ALL USING (auth.uid() = user_id OR auth.uid() IN (SELECT COALESCE(user_id, owner_id) FROM public.shops WHERE id = shop_id) OR public.check_is_admin(auth.uid()));

COMMIT;
