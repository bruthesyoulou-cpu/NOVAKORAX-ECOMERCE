-- =========================================================================
-- SQL Migration: 36_vendor_hub_and_payouts.sql
-- Module: Hub Marchand Vendeur, Variantes Produits, Subscriptions & Retraits (Payouts)
-- =========================================================================

BEGIN;

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLE PRODUCT_VARIANTS (Variantes Tailles S, M, L, XL et Couleurs)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    size TEXT CHECK (size IN ('S', 'M', 'L', 'XL', 'XXL', 'UNIQUE')),
    color TEXT,
    stock_quantity INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABLE SHOP_SUBSCRIPTIONS (Historique des Abonnements Vendeurs)
CREATE TABLE IF NOT EXISTS public.shop_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    plan_name TEXT CHECK (plan_name IN ('Gratuit', 'Basic', 'Pro', 'Collector')),
    price_fcfa NUMERIC(12, 2) DEFAULT 0.00,
    product_limit INT DEFAULT 5,
    starts_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled'))
);

-- 4. TABLE VENDOR_PAYOUTS (Demandes de Retraits Wave / Orange Money)
CREATE TABLE IF NOT EXISTS public.vendor_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    amount_fcfa NUMERIC(12, 2) NOT NULL CHECK (amount_fcfa > 0),
    payout_method TEXT NOT NULL CHECK (payout_method IN ('wave_senegal', 'orange_money', 'free_money', 'bank_transfer')),
    phone_number TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'processed', 'rejected')),
    transaction_ref TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    processed_at TIMESTAMPTZ
);

-- 5. AJOUT DE COLONNES MANQUANTES SUR SHOPS ET PRODUCTS
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS banner_url TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS pickup_address TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS domain_name TEXT;

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_3d_ar_compatible BOOLEAN DEFAULT FALSE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gallery_urls JSONB DEFAULT '[]'::jsonb;

-- 6. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_shop_subscriptions_shop_id ON public.shop_subscriptions(shop_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payouts_shop_id ON public.vendor_payouts(shop_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payouts_user_id ON public.vendor_payouts(user_id);

-- 7. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_payouts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read product variants" ON public.product_variants;
CREATE POLICY "Public read product variants" ON public.product_variants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Vendors manage product variants" ON public.product_variants;
CREATE POLICY "Vendors manage product variants" ON public.product_variants FOR ALL 
USING (
    auth.uid() IN (
        SELECT COALESCE(user_id, owner_id) FROM public.shops s 
        JOIN public.products p ON p.shop_id = s.id 
        WHERE p.id = product_id
    ) OR public.check_is_admin(auth.uid())
);

DROP POLICY IF EXISTS "Vendors view own payouts" ON public.vendor_payouts;
CREATE POLICY "Vendors view own payouts" ON public.vendor_payouts FOR ALL 
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

COMMIT;
