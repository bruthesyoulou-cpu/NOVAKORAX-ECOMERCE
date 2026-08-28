-- =========================================================================
-- SQL Migration: 33_vendor_onboarding_and_shops.sql
-- Module: Tunnel d'inscription marchand, Table Shops / Vendor Profiles, SAS Admin & RLS
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TYPES & ENUMS DE VÉRIFICATION
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_plan_enum') THEN
        CREATE TYPE public.subscription_plan_enum AS ENUM ('basic', 'business', 'premium');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'legal_status_enum') THEN
        CREATE TYPE public.legal_status_enum AS ENUM ('particulier', 'entreprise');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vendor_status_enum') THEN
        CREATE TYPE public.vendor_status_enum AS ENUM ('draft', 'pending_approval', 'active', 'rejected');
    END IF;
END $$;

-- 2. CRÉATION OU MISE À JOUR DE LA TABLE PRINCIPALE: shops
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Assurer l'existence de toutes les colonnes requises (en cas de table existante sans user_id)
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS shop_name TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'basic';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS legal_status TEXT DEFAULT 'particulier';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS kyc_documents JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending_approval';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- 3. SYNCHRONISER LES COLONNES DE NOM ET USER_ID
CREATE OR REPLACE FUNCTION public.sync_shop_names()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.shop_name IS NULL AND NEW.name IS NOT NULL THEN
        NEW.shop_name := NEW.name;
    ELSIF NEW.name IS NULL AND NEW.shop_name IS NOT NULL THEN
        NEW.name := NEW.shop_name;
    END IF;
    IF NEW.user_id IS NULL AND NEW.owner_id IS NOT NULL THEN
        NEW.user_id := NEW.owner_id;
    ELSIF NEW.owner_id IS NULL AND NEW.user_id IS NOT NULL THEN
        NEW.owner_id := NEW.user_id;
    END IF;
    NEW.updated_at := timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_shop_names ON public.shops;
CREATE TRIGGER trg_sync_shop_names
    BEFORE INSERT OR UPDATE ON public.shops
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_shop_names();

-- 4. VUE DE RÉTROCOMPATIBILITÉ: vendor_profiles
CREATE OR REPLACE VIEW public.vendor_profiles AS
SELECT 
    id,
    COALESCE(user_id, owner_id) AS user_id,
    COALESCE(shop_name, name, 'Boutique Sans Nom') AS shop_name,
    description,
    subscription_plan,
    legal_status,
    kyc_documents,
    status,
    rejection_reason,
    created_at,
    updated_at
FROM public.shops;

-- 5. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_shops_user_id ON public.shops(user_id);
CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON public.shops(owner_id);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops(status);
CREATE INDEX IF NOT EXISTS idx_shops_subscription_plan ON public.shops(subscription_plan);

-- 6. FONCTION HELPER ADMIN CHECK: check_is_admin
CREATE OR REPLACE FUNCTION public.check_is_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
DECLARE
    v_is_admin BOOLEAN := FALSE;
BEGIN
    IF p_user_id IS NULL THEN
        RETURN FALSE;
    END IF;

    SELECT COALESCE(is_admin, FALSE) INTO v_is_admin
    FROM public.profiles
    WHERE id = p_user_id;

    RETURN COALESCE(v_is_admin, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. POLITIQUE DE SÉCURITÉ ROW LEVEL SECURITY (RLS) SUR LA TABLE `shops`
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active shops" ON public.shops;
CREATE POLICY "Public can view active shops" ON public.shops
    FOR SELECT
    USING (
        status IN ('active', 'approved')
        OR auth.uid() = user_id 
        OR auth.uid() = owner_id
        OR public.check_is_admin(auth.uid())
    );

DROP POLICY IF EXISTS "Vendors can insert their own shop" ON public.shops;
CREATE POLICY "Vendors can insert their own shop" ON public.shops
    FOR INSERT
    WITH CHECK (
        auth.uid() = user_id 
        OR auth.uid() = owner_id 
        OR public.check_is_admin(auth.uid())
        OR auth.uid() IS NOT NULL
    );

DROP POLICY IF EXISTS "Vendors can update their own shop" ON public.shops;
CREATE POLICY "Vendors can update their own shop" ON public.shops
    FOR UPDATE
    USING (
        auth.uid() = user_id 
        OR auth.uid() = owner_id 
        OR public.check_is_admin(auth.uid())
    )
    WITH CHECK (
        auth.uid() = user_id 
        OR auth.uid() = owner_id 
        OR public.check_is_admin(auth.uid())
    );

DROP POLICY IF EXISTS "Super Admin full control on shops" ON public.shops;
CREATE POLICY "Super Admin full control on shops" ON public.shops
    FOR ALL
    USING (public.check_is_admin(auth.uid()))
    WITH CHECK (public.check_is_admin(auth.uid()));

-- 8. RATTACHEMENT OBLIGATOIRE DE LA TABLE `products` À `shop_id` ET `user_id`
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON public.products(user_id);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products" ON public.products
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Vendors can manage their own products" ON public.products;
CREATE POLICY "Vendors can manage their own products" ON public.products
    FOR ALL
    USING (
        auth.uid() = user_id 
        OR auth.uid() IN (SELECT COALESCE(user_id, owner_id) FROM public.shops WHERE id = shop_id)
        OR public.check_is_admin(auth.uid())
        OR auth.uid() IS NOT NULL
    )
    WITH CHECK (
        auth.uid() = user_id 
        OR auth.uid() IN (SELECT COALESCE(user_id, owner_id) FROM public.shops WHERE id = shop_id)
        OR public.check_is_admin(auth.uid())
        OR auth.uid() IS NOT NULL
    );
