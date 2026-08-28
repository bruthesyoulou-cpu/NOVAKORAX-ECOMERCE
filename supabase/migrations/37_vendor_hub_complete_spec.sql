-- =========================================================================
-- SQL Migration: 37_vendor_hub_complete_spec.sql
-- Module: Cahier des charges complet Hub Vendeur, Abonnements & WebSockets Realtime
-- =========================================================================

BEGIN;

-- 1. TABLE SHOPS (Boutiques Partenaires)
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT UNIQUE,
    logo_url TEXT,
    banner_url TEXT,
    address TEXT,
    phone TEXT,
    subscription_tier TEXT DEFAULT 'Gratuit' CHECK (subscription_tier IN ('Gratuit', 'Basic', 'Pro Business', 'Premium Collector')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABLE PRODUCTS (Catalogue d'Articles)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    price_fcfa NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_ar_enabled BOOLEAN DEFAULT FALSE,
    nfc_tag_id TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABLE PRODUCT_VARIANTS (Tailles S, M, L, XL, XXL)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    size TEXT CHECK (size IN ('S', 'M', 'L', 'XL', 'XXL', 'UNIQUE')),
    color TEXT,
    stock_quantity INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TABLE VENDOR_PAYOUTS (Retraits Wave & Orange Money)
CREATE TABLE IF NOT EXISTS public.vendor_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    amount_fcfa NUMERIC(12, 2) NOT NULL CHECK (amount_fcfa > 0),
    payment_method TEXT CHECK (payment_method IN ('wave', 'orange_money', 'free_money')),
    phone_number TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_shops_user_id ON public.shops(user_id);
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payouts_shop_id ON public.vendor_payouts(shop_id);

-- 6. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_payouts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view active shops" ON public.shops;
CREATE POLICY "Public view active shops" ON public.shops FOR SELECT USING (status = 'active' OR auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage own shop" ON public.shops;
CREATE POLICY "Vendors manage own shop" ON public.shops FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid())) WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Vendors manage own products" ON public.products;
CREATE POLICY "Vendors manage own products" ON public.products FOR ALL USING (auth.uid() IN (SELECT user_id FROM public.shops WHERE id = shop_id) OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage own payouts" ON public.vendor_payouts;
CREATE POLICY "Vendors manage own payouts" ON public.vendor_payouts FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

COMMIT;
