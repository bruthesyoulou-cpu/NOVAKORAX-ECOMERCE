-- =========================================================================
-- SCRIPT SQL MASTER UNIFIÉ (« ZERO-ERROR ») — ÉCOSYSTÈME NOVAKORAX
-- Fichier: 00_master_novakorax_schema.sql
-- Description: Initialisation, mise à jour et restauration intégrale de la DB.
-- =========================================================================

BEGIN;

-- -------------------------------------------------------------------------
-- ÉTAPE 1 : EXTENSIONS REQUISES
-- -------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------------------
-- ÉTAPE 2 : NETTOYAGE PRÉVENTIF DES ANCIENNES SIGNATURES DE FONCTIONS
-- -------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.check_is_admin(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.check_is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.sync_shop_names() CASCADE;
DROP FUNCTION IF EXISTS public.handle_delivery_completion() CASCADE;

-- -------------------------------------------------------------------------
-- ÉTAPE 3 : RECRÉATION IMMÉDIATE DES FONCTIONS SOUVERAINES SÉCURISÉES
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    IF user_id IS NULL THEN
        RETURN FALSE;
    END IF;

    RETURN EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = user_id AND (is_admin = TRUE OR role IN ('admin', 'super_admin'))
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public, pg_temp;

-- -------------------------------------------------------------------------
-- ÉTAPE 4 : TYPES ENUMS VÉRIFIÉS
-- -------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role_enum') THEN
        CREATE TYPE public.user_role_enum AS ENUM ('client', 'vendor', 'courier', 'admin');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_plan_enum') THEN
        CREATE TYPE public.subscription_plan_enum AS ENUM ('basic', 'business', 'premium');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'legal_status_enum') THEN
        CREATE TYPE public.legal_status_enum AS ENUM ('particulier', 'entreprise');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vendor_status_enum') THEN
        CREATE TYPE public.vendor_status_enum AS ENUM ('draft', 'pending_approval', 'active', 'rejected', 'approved', 'suspended');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'delivery_status_enum') THEN
        CREATE TYPE public.delivery_status_enum AS ENUM ('pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled', 'failed');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'incident_severity_enum') THEN
        CREATE TYPE public.incident_severity_enum AS ENUM ('INFO', 'WARNING', 'HIGH', 'CRITICAL');
    END IF;
END $$;

-- -------------------------------------------------------------------------
-- ÉTAPE 5 : TABLES PARENTES MAÎTRESSES
-- -------------------------------------------------------------------------

-- 5.1. TABLE PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    role TEXT DEFAULT 'client' CHECK (role IN ('client', 'vendor', 'courier', 'admin', 'super_admin')),
    profile_type TEXT DEFAULT 'client' CHECK (profile_type IN ('client', 'vendeur')),
    nickname TEXT,
    signature TEXT,
    status_text TEXT DEFAULT 'En ligne',
    avatar_image TEXT,
    cover_image TEXT,
    cover_type TEXT DEFAULT 'image',
    avatar_mode TEXT DEFAULT 'photo',
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'client';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profile_type TEXT DEFAULT 'client';

-- 5.2. TABLE SHOPS (Boutiques Vendeurs)
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    shop_name TEXT,
    name TEXT,
    description TEXT,
    subscription_plan TEXT DEFAULT 'basic' CHECK (subscription_plan IN ('basic', 'business', 'premium')),
    legal_status TEXT DEFAULT 'particulier' CHECK (legal_status IN ('particulier', 'entreprise')),
    kyc_documents JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'pending_approval' CHECK (status IN ('draft', 'pending_approval', 'active', 'rejected', 'approved', 'suspended')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS shop_name TEXT;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'basic';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS legal_status TEXT DEFAULT 'particulier';
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS kyc_documents JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending_approval';

-- Vue de rétrocompatibilité vendor_profiles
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

-- -------------------------------------------------------------------------
-- ÉTAPE 6 : TABLES ENFANTS (DÉPENDANCES & CLÉS ÉTRANGÈRES)
-- -------------------------------------------------------------------------

-- 6.1. TABLE PRODUCTS (Catalogue d'Articles)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    status TEXT DEFAULT 'published',
    category TEXT DEFAULT 'Textile',
    sizes TEXT,
    colors TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 6.2. TABLES ORDERS & ORDER_ITEMS
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL,
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status TEXT DEFAULT 'pending',
    payment_method TEXT DEFAULT 'cash',
    shipping_address TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    quantity INT DEFAULT 1,
    unit_price NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.3. TABLES COURIERS & COURIER_APPLICATIONS
CREATE TABLE IF NOT EXISTS public.couriers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle_type TEXT DEFAULT 'moto',
    is_online BOOLEAN DEFAULT FALSE,
    current_lat DOUBLE PRECISION,
    current_lng DOUBLE PRECISION,
    status TEXT DEFAULT 'approved',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.courier_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle_type TEXT DEFAULT 'moto',
    kyc_status TEXT DEFAULT 'pending_review',
    id_card_url TEXT,
    license_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.4. TABLE COURIER_EARNINGS_WALLETS (Portefeuilles Livreurs)
CREATE TABLE IF NOT EXISTS public.courier_earnings_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    courier_id UUID REFERENCES public.couriers(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    balance NUMERIC(12, 2) DEFAULT 0.00,
    total_earned NUMERIC(12, 2) DEFAULT 0.00,
    tips_amount NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.5. TABLES DELIVERIES & ORDER_TRACKING
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    courier_id UUID REFERENCES public.couriers(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    pickup_address TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    secret_pin TEXT DEFAULT '1234',
    status TEXT DEFAULT 'pending',
    proof_of_delivery_url TEXT,
    delivery_fee NUMERIC(12, 2) DEFAULT 2000.00,
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.6. TABLE USER_DEVICE_PREFERENCES
CREATE TABLE IF NOT EXISTS public.user_device_preferences (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    accent_color TEXT DEFAULT '#00E5FF',
    system_theme TEXT DEFAULT 'dark',
    i18n_language TEXT DEFAULT 'fr',
    haptic_vibration_enabled BOOLEAN DEFAULT TRUE,
    audio_sound_enabled BOOLEAN DEFAULT TRUE,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.7. TABLE ACTIVE_USER_SESSIONS
CREATE TABLE IF NOT EXISTS public.active_user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token TEXT NOT NULL,
    device_info TEXT,
    ip_address TEXT,
    last_active_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

-- 6.8. TABLE USER_PAYMENT_METHODS
CREATE TABLE IF NOT EXISTS public.user_payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    payment_type TEXT NOT NULL,
    provider_name TEXT NOT NULL,
    account_identifier TEXT NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.9. TABLE USER_NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.user_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    action_url TEXT,
    action_label TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.10. TABLES CERTIFICATES & OWNERSHIP TRANSFERS (Puces NFC)
CREATE TABLE IF NOT EXISTS public.item_certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_name TEXT NOT NULL,
    serial_number TEXT UNIQUE NOT NULL,
    nfc_chip_uid TEXT UNIQUE NOT NULL,
    current_owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_authentic BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.ownership_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_id UUID REFERENCES public.item_certificates(id) ON DELETE CASCADE,
    from_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    to_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    sale_price NUMERIC(12, 2) DEFAULT 0.00,
    transferred_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.11. TABLE KORAX_KARMA_STATS
CREATE TABLE IF NOT EXISTS public.korax_karma_stats (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    karma_score INT DEFAULT 100,
    trust_level TEXT DEFAULT 'BRONZE',
    completed_orders INT DEFAULT 0,
    total_spent NUMERIC(12, 2) DEFAULT 0.00,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6.12. TABLE FHT_DONATIONS
CREATE TABLE IF NOT EXISTS public.fht_donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    donor_name TEXT,
    amount NUMERIC(12, 2) NOT NULL,
    cause_title TEXT DEFAULT 'Soutien FHT',
    transaction_ref TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- ÉTAPE 7 : TABLES DE CONTRÔLE SUPER ADMIN & TÉLÉMÉTRIE SENTINEL
-- -------------------------------------------------------------------------

-- 7.1. TABLE APP_FEATURE_FLAGS
CREATE TABLE IF NOT EXISTS public.app_feature_flags (
    feature_key TEXT PRIMARY KEY,
    is_enabled BOOLEAN DEFAULT TRUE,
    description TEXT,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7.2. TABLE SYSTEM_INCIDENTS
CREATE TABLE IF NOT EXISTS public.system_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    severity TEXT DEFAULT 'WARNING' CHECK (severity IN ('INFO', 'WARNING', 'HIGH', 'CRITICAL')),
    component_name TEXT NOT NULL,
    route_path TEXT,
    error_message TEXT NOT NULL,
    auto_heal_status TEXT DEFAULT 'PENDING',
    healing_attempts INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7.3. TABLE AUTO_HEAL_LOGS
CREATE TABLE IF NOT EXISTS public.auto_heal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.system_incidents(id) ON DELETE CASCADE,
    agent_involved TEXT DEFAULT 'IA Master Sentinel',
    action_taken TEXT NOT NULL,
    is_successful BOOLEAN DEFAULT TRUE,
    execution_time_ms INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7.4. TABLE ADMIN_RELEASES_AND_MEDIA
CREATE TABLE IF NOT EXISTS public.admin_releases_and_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    version_tag TEXT NOT NULL,
    release_notes TEXT,
    media_url TEXT,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- -------------------------------------------------------------------------
-- ÉTAPE 8 : TRIGGERS AUTOMATISÉS ET RÉTRIBUTION FINANCIÈRE
-- -------------------------------------------------------------------------

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_shops_updated_at ON public.shops;
CREATE TRIGGER trg_shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger Synchronisation Boutique shop_name <-> name et user_id <-> owner_id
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
$$ LANGUAGE plpgsql SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_sync_shop_names ON public.shops;
CREATE TRIGGER trg_sync_shop_names BEFORE INSERT OR UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.sync_shop_names();

-- Trigger Rétribution Financière Livreur et Points Karma Client lors de la Livraison
CREATE OR REPLACE FUNCTION public.handle_delivery_completion()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'delivered' AND (OLD.status IS NULL OR OLD.status != 'delivered') THEN
        -- Rétribution du solde livreur (frais de livraison)
        IF NEW.courier_id IS NOT NULL THEN
            UPDATE public.courier_earnings_wallets
            SET balance = balance + COALESCE(NEW.delivery_fee, 2000.00),
                total_earned = total_earned + COALESCE(NEW.delivery_fee, 2000.00),
                updated_at = timezone('utc'::text, now())
            WHERE courier_id = NEW.courier_id;
        END IF;

        -- Attribution de 50 Points Karma au client
        IF NEW.customer_id IS NOT NULL THEN
            INSERT INTO public.korax_karma_stats (user_id, karma_score, completed_orders)
            VALUES (NEW.customer_id, 150, 1)
            ON CONFLICT (user_id) DO UPDATE 
            SET karma_score = public.korax_karma_stats.karma_score + 50,
                completed_orders = public.korax_karma_stats.completed_orders + 1,
                updated_at = timezone('utc'::text, now());
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_delivery_completion ON public.deliveries;
CREATE TRIGGER trg_delivery_completion AFTER UPDATE ON public.deliveries FOR EACH ROW EXECUTE FUNCTION public.handle_delivery_completion();

-- -------------------------------------------------------------------------
-- ÉTAPE 9 : ROW LEVEL SECURITY (RLS) ET POLITIQUES DE SÉCURITÉ
-- -------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courier_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courier_earnings_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_device_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.active_user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ownership_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.korax_karma_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fht_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auto_heal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_releases_and_media ENABLE ROW LEVEL SECURITY;

-- Politiques Profiles
DROP POLICY IF EXISTS "Public profiles read" ON public.profiles;
CREATE POLICY "Public profiles read" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "User self edit profile" ON public.profiles;
CREATE POLICY "User self edit profile" ON public.profiles FOR ALL USING (auth.uid() = id OR public.check_is_admin(auth.uid()));

-- Politiques Shops
DROP POLICY IF EXISTS "Public view active shops" ON public.shops;
CREATE POLICY "Public view active shops" ON public.shops FOR SELECT USING (status IN ('active', 'approved') OR auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Vendors manage own shop" ON public.shops;
CREATE POLICY "Vendors manage own shop" ON public.shops FOR ALL USING (auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid())) WITH CHECK (auth.uid() = user_id OR auth.uid() = owner_id OR public.check_is_admin(auth.uid()));

-- Politiques Products
DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Vendors manage products" ON public.products;
CREATE POLICY "Vendors manage products" ON public.products FOR ALL USING (auth.uid() = user_id OR auth.uid() IN (SELECT COALESCE(user_id, owner_id) FROM public.shops WHERE id = shop_id) OR public.check_is_admin(auth.uid()));

-- Politiques Feature Flags & System Incidents (Super Admin Bypass)
DROP POLICY IF EXISTS "Admin full control feature flags" ON public.app_feature_flags;
CREATE POLICY "Admin full control feature flags" ON public.app_feature_flags FOR ALL USING (public.check_is_admin(auth.uid())) WITH CHECK (public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Public read feature flags" ON public.app_feature_flags;
CREATE POLICY "Public read feature flags" ON public.app_feature_flags FOR SELECT USING (true);

-- Politiques Notifications
DROP POLICY IF EXISTS "User read notifications" ON public.user_notifications;
CREATE POLICY "User read notifications" ON public.user_notifications FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- -------------------------------------------------------------------------
-- ÉTAPE 10 : INDEX DE PERFORMANCE SUR CLÉS ÉTRANGÈRES ET RECHERCHES
-- -------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_shops_user_id ON public.shops(user_id);
CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON public.shops(owner_id);
CREATE INDEX IF NOT EXISTS idx_shops_status ON public.shops(status);
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON public.products(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON public.orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_courier_id ON public.deliveries(courier_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_customer_id ON public.deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON public.user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_system_incidents_severity ON public.system_incidents(severity);

COMMIT;
