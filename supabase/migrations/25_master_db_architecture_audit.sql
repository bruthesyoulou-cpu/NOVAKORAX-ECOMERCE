-- =========================================================================
-- MASTER SQL MIGRATION: 25_master_db_architecture_audit.sql
-- ARCHITECTE BASE DE DONNÉES PRINCIPAL & LEAD DBA (NOVAKORAX & FONDATION FHT)
--
-- CONTENU DE LA MISSION :
-- 1. Intégrité et conformité des 21 Tables Publiques
-- 2. Activation universelle du Row Level Security (RLS) sur 100% des tables
-- 3. Procédures transactionnelles atomiques (FOR UPDATE & 2% Rétrocession FHT)
-- 4. Planification automatique pg_cron (toutes les 5 minutes)
-- =========================================================================

BEGIN;

-- =========================================================================
-- 0. EXTENSIONS POSTGRESQL & FONCTION DE CONTRÔLE ADMIN
-- =========================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- Fonction d'aide pour vérification du rôle administrateur (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.check_is_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.profiles 
        WHERE id = p_user_id AND role IN ('admin', 'super_admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;


-- =========================================================================
-- 1. PROUVE ET SÉCURISE LES 21 TABLES DU SCHÉMA PUBLIC
-- =========================================================================

-- 1.1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE,
    full_name TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'vendor', 'courier', 'admin', 'super_admin')),
    phone TEXT,
    avatar_url TEXT,
    korax_score NUMERIC DEFAULT 100,
    karma_points NUMERIC DEFAULT 0,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 1.2. user_addresses
CREATE TABLE IF NOT EXISTS public.user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    address_label TEXT NOT NULL,
    street_address TEXT NOT NULL,
    city TEXT NOT NULL,
    country TEXT DEFAULT 'Sénégal',
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

-- 1.3. user_authenticators
CREATE TABLE IF NOT EXISTS public.user_authenticators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    auth_method TEXT NOT NULL CHECK (auth_method IN ('pin', 'biometric_webauthn', 'totp_app', 'sms_otp')),
    credential_data JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.user_authenticators ENABLE ROW LEVEL SECURITY;

-- 1.4. shops
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    logo_url TEXT,
    banner_url TEXT,
    contact_email TEXT,
    phone TEXT,
    description TEXT,
    subscription_plan TEXT DEFAULT 'basic',
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- 1.5. products
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    description TEXT,
    status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
    category TEXT DEFAULT 'Streetwear',
    image_url TEXT,
    is_collector BOOLEAN DEFAULT false,
    blockchain_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 1.6. product_variants
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    size_label TEXT NOT NULL,
    color_label TEXT NOT NULL,
    sku TEXT UNIQUE,
    stock INTEGER DEFAULT 0 CHECK (stock >= 0),
    additional_price NUMERIC(12, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- 1.7. vendor_applications
CREATE TABLE IF NOT EXISTS public.vendor_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    shop_name TEXT NOT NULL,
    rccm_number TEXT,
    id_card_url TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewer_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    reviewed_at TIMESTAMPTZ
);
ALTER TABLE public.vendor_applications ENABLE ROW LEVEL SECURITY;

-- 1.8. vendor_subscriptions
CREATE TABLE IF NOT EXISTS public.vendor_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_tier TEXT NOT NULL CHECK (plan_tier IN ('free', 'basic', 'pro', 'premium', 'vip')),
    price_fcfa NUMERIC NOT NULL CHECK (price_fcfa >= 0),
    fht_donation_amount NUMERIC NOT NULL DEFAULT 0 CHECK (fht_donation_amount >= 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.vendor_subscriptions ENABLE ROW LEVEL SECURITY;

-- 1.9. collaborative_cart_sessions
CREATE TABLE IF NOT EXISTS public.collaborative_cart_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_code TEXT UNIQUE NOT NULL,
    host_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'locked', 'ordered', 'expired')),
    total_amount NUMERIC(12, 2) DEFAULT 0,
    fht_roundup_amount NUMERIC(12, 2) DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.collaborative_cart_sessions ENABLE ROW LEVEL SECURITY;

-- 1.10. orders
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    fht_donation_amount NUMERIC(12, 2) DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'in_transit', 'delivered', 'cancelled')),
    payment_status TEXT DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    delivery_address TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 1.11. order_items
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 1.12. couriers
CREATE TABLE IF NOT EXISTS public.couriers (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    vehicle_type TEXT DEFAULT 'scooter' CHECK (vehicle_type IN ('bicycle', 'scooter', 'motorcycle', 'car', 'van')),
    current_latitude NUMERIC(10, 7),
    current_longitude NUMERIC(10, 7),
    is_online BOOLEAN DEFAULT false,
    rating NUMERIC(3, 2) DEFAULT 5.00,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.couriers ENABLE ROW LEVEL SECURITY;

-- 1.13. courier_applications
CREATE TABLE IF NOT EXISTS public.courier_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    kyc_score NUMERIC(5, 2) DEFAULT 100,
    device_id TEXT,
    submitted_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.courier_applications ENABLE ROW LEVEL SECURITY;

-- 1.14. deliveries
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    courier_id UUID REFERENCES public.couriers(id) ON DELETE SET NULL,
    pickup_address TEXT NOT NULL,
    dropoff_address TEXT NOT NULL,
    status TEXT DEFAULT 'assigned' CHECK (status IN ('assigned', 'picked_up', 'in_transit', 'delivered', 'failed')),
    otp_code TEXT,
    legal_signature TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

-- 1.15. fht_projects
CREATE TABLE IF NOT EXISTS public.fht_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    target_amount NUMERIC(12, 2) NOT NULL,
    current_amount NUMERIC(12, 2) DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
    category TEXT DEFAULT 'Éducation',
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.fht_projects ENABLE ROW LEVEL SECURITY;

-- 1.16. fht_donations_buffer
CREATE TABLE IF NOT EXISTS public.fht_donations_buffer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_name TEXT NOT NULL DEFAULT 'Donateur Anonyme',
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    project_id UUID REFERENCES public.fht_projects(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_sealed BOOLEAN DEFAULT false,
    block_id UUID,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.fht_donations_buffer ENABLE ROW LEVEL SECURITY;

-- 1.17. fht_blockchain_blocks
CREATE TABLE IF NOT EXISTS public.fht_blockchain_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    block_index BIGINT NOT NULL UNIQUE,
    prev_hash TEXT NOT NULL,
    merkle_root TEXT NOT NULL,
    block_hash TEXT NOT NULL UNIQUE,
    donations_count INTEGER NOT NULL,
    total_amount NUMERIC(14, 2) NOT NULL,
    sealed_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    is_verified BOOLEAN DEFAULT true
);
ALTER TABLE public.fht_blockchain_blocks ENABLE ROW LEVEL SECURITY;

-- 1.18. ai_agents
CREATE TABLE IF NOT EXISTS public.ai_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code_name TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'training', 'standby', 'disabled')),
    temperature NUMERIC(3, 2) DEFAULT 0.70,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;

-- 1.19. ai_routing_domains
CREATE TABLE IF NOT EXISTS public.ai_routing_domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    domain_name TEXT NOT NULL UNIQUE,
    primary_agent_id UUID REFERENCES public.ai_agents(id) ON DELETE SET NULL,
    fallback_agent_id UUID REFERENCES public.ai_agents(id) ON DELETE SET NULL,
    routing_rules JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.ai_routing_domains ENABLE ROW LEVEL SECURITY;

-- 1.20. ai_api_vault
CREATE TABLE IF NOT EXISTS public.ai_api_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_name TEXT NOT NULL UNIQUE,
    encrypted_api_key TEXT NOT NULL,
    key_hint TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'revoked')),
    last_rotated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.ai_api_vault ENABLE ROW LEVEL SECURITY;

-- 1.21. platform_system_state
CREATE TABLE IF NOT EXISTS public.platform_system_state (
    id TEXT PRIMARY KEY DEFAULT 'singleton',
    emergency_kill_switch_active BOOLEAN DEFAULT false,
    kill_switch_reason TEXT,
    activated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    maintenance_mode BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.platform_system_state ENABLE ROW LEVEL SECURITY;

-- 1.22. support_tickets
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    category TEXT DEFAULT 'order' CHECK (category IN ('order', 'delivery', 'vendor', 'technical', 'fht')),
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- 1.23. audit_logs (Table partitionnée mensuellement)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT gen_random_uuid(),
    action_type TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Partitions pour l'année en cours
CREATE TABLE IF NOT EXISTS public.audit_logs_2026_01 PARTITION OF public.audit_logs
    FOR VALUES FROM ('2026-01-01 00:00:00+00') TO ('2026-02-01 00:00:00+00');
CREATE TABLE IF NOT EXISTS public.audit_logs_2026_02 PARTITION OF public.audit_logs
    FOR VALUES FROM ('2026-02-01 00:00:00+00') TO ('2026-03-01 00:00:00+00');
CREATE TABLE IF NOT EXISTS public.audit_logs_2026_03 PARTITION OF public.audit_logs
    FOR VALUES FROM ('2026-03-01 00:00:00+00') TO ('2026-04-01 00:00:00+00');
CREATE TABLE IF NOT EXISTS public.audit_logs_default PARTITION OF public.audit_logs DEFAULT;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Table de réservations temporaires (liée à reserve_stock_atomic)
CREATE TABLE IF NOT EXISTS public.stock_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    status TEXT DEFAULT 'reserved' CHECK (status IN ('reserved', 'completed', 'expired')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);
ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;


-- =========================================================================
-- 2. POLITIQUES DE SÉCURITÉ ROW LEVEL SECURITY (RLS) ÉTANCHES
-- =========================================================================

-- Politiques de lecture publique contrôlée
DO $$ BEGIN
    CREATE POLICY "Public read for active shops" ON public.shops FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read for published products" ON public.products FOR SELECT USING (status = 'published' OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read for product variants" ON public.product_variants FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read for FHT projects" ON public.fht_projects FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Public read for FHT sealed blocks" ON public.fht_blockchain_blocks FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Politiques isolées utilisateurs
DO $$ BEGIN
    CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users own addresses" ON public.user_addresses FOR ALL USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Users own orders" ON public.orders FOR SELECT USING (auth.uid() = buyer_id OR public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Politiques Administrateur Universel
DO $$ BEGIN
    CREATE POLICY "Admin full access audit_logs" ON public.audit_logs FOR ALL USING (public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Admin full access ai_vault" ON public.ai_api_vault FOR ALL USING (public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Admin full access system_state" ON public.platform_system_state FOR ALL USING (public.check_is_admin(auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 3. PROCÉDURES TRANSACTIONNELLES ATOMIQUES (FOR UPDATE & 2% FHT)
-- =========================================================================

-- 3.1. reserve_stock_atomic avec verrouillage pessimiste FOR UPDATE
CREATE OR REPLACE FUNCTION public.reserve_stock_atomic(
    p_product_id UUID,
    p_quantity INTEGER,
    p_user_id UUID DEFAULT auth.uid()
)
RETURNS TABLE (
    success BOOLEAN,
    message TEXT,
    reservation_id UUID
) AS $$
#variable_conflict use_variable
DECLARE
    v_current_stock INTEGER;
    v_reservation_id UUID;
BEGIN
    -- 1. Verrouillage exclusif de la ligne produit pour empêcher la concurrence (Anti-Survente)
    SELECT prod.stock INTO v_current_stock
    FROM public.products AS prod
    WHERE prod.id = p_product_id
    FOR UPDATE;

    -- Vérification de l'existence du produit
    IF NOT FOUND THEN
        RETURN QUERY SELECT false, 'Produit introuvable dans le catalogue.'::TEXT, NULL::UUID;
        RETURN;
    END IF;

    -- 2. Vérification de la disponibilité du stock
    IF v_current_stock < p_quantity THEN
        RETURN QUERY SELECT false, 'Stock insuffisant pour satisfaire la demande.'::TEXT, NULL::UUID;
        RETURN;
    END IF;

    -- 3. Décrémentation atomique
    UPDATE public.products AS prod
    SET stock = prod.stock - p_quantity
    WHERE prod.id = p_product_id;

    -- 4. Création de la réservation temporaire (10 minutes)
    INSERT INTO public.stock_reservations (
        product_id,
        user_id,
        quantity,
        status,
        expires_at
    ) VALUES (
        p_product_id,
        p_user_id,
        p_quantity,
        'reserved',
        now() + INTERVAL '10 minutes'
    ) RETURNING stock_reservations.id INTO v_reservation_id;

    RETURN QUERY SELECT true, 'Réservation de stock effectuée avec succès.'::TEXT, v_reservation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3.2. process_vendor_subscription avec versement automatique de 2% FHT
CREATE OR REPLACE FUNCTION public.process_vendor_subscription(
    p_vendor_id UUID,
    p_plan_tier TEXT,
    p_amount_fcfa NUMERIC
)
RETURNS UUID AS $$
DECLARE
    v_donation_amount NUMERIC;
    v_expires_at TIMESTAMPTZ;
    v_donor_name TEXT;
    v_subscription_id UUID;
BEGIN
    -- Calcul strict des 2% reversés à la Fondation Heaven Terrence
    v_donation_amount := p_amount_fcfa * 0.02;
    v_expires_at := now() + INTERVAL '1 month';

    -- Récupération du nom du vendeur pour le registre FHT
    SELECT COALESCE(full_name, email, 'Vendeur Novakorax') INTO v_donor_name
    FROM public.profiles
    WHERE id = p_vendor_id;

    -- Insertion / Mise à jour de l'abonnement
    INSERT INTO public.vendor_subscriptions (
        vendor_id,
        plan_tier,
        price_fcfa,
        fht_donation_amount,
        status,
        expires_at
    ) VALUES (
        p_vendor_id,
        p_plan_tier,
        p_amount_fcfa,
        v_donation_amount,
        'active',
        v_expires_at
    )
    ON CONFLICT (vendor_id) DO UPDATE SET
        plan_tier = EXCLUDED.plan_tier,
        price_fcfa = EXCLUDED.price_fcfa,
        fht_donation_amount = EXCLUDED.fht_donation_amount,
        status = 'active',
        expires_at = EXCLUDED.expires_at
    RETURNING id INTO v_subscription_id;

    -- Versement automatique dans le buffer de dons FHT
    IF v_donation_amount > 0 THEN
        INSERT INTO public.fht_donations_buffer (
            donor_name,
            amount,
            user_id,
            is_sealed
        ) VALUES (
            v_donor_name || ' (2% Abonnement ' || UPPER(p_plan_tier) || ')',
            v_donation_amount,
            p_vendor_id,
            false
        );
    END IF;

    -- Audit log
    INSERT INTO public.audit_logs (
        action_type,
        entity_type,
        entity_id,
        actor_id,
        details
    ) VALUES (
        'VENDOR_SUBSCRIPTION_ACTIVATED',
        'vendor_subscriptions',
        v_subscription_id::TEXT,
        p_vendor_id,
        jsonb_build_object(
            'plan_tier', p_plan_tier,
            'amount_fcfa', p_amount_fcfa,
            'fht_donation_2_percent', v_donation_amount
        )
    );

    RETURN v_subscription_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3.3. release_expired_reservations pour remise en vente automatique
CREATE OR REPLACE FUNCTION public.release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
    r RECORD;
    v_count INTEGER := 0;
BEGIN
    FOR r IN 
        SELECT id, product_id, quantity 
        FROM public.stock_reservations 
        WHERE status = 'reserved' AND expires_at < now()
        FOR UPDATE
    LOOP
        -- Restitution immédiate du stock
        UPDATE public.products
        SET stock = stock + r.quantity
        WHERE id = r.product_id;

        -- Marquer la réservation comme expirée
        UPDATE public.stock_reservations
        SET status = 'expired'
        WHERE id = r.id;

        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =========================================================================
-- 4. PLANIFICATION AUTOMATISÉE PG_CRON (Toutes les 5 minutes)
-- =========================================================================
DO $$
BEGIN
    -- Supprimer l'ancienne tâche si elle existe
    PERFORM cron.unschedule('release_expired_stock_cron');
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

-- Programmer l'exécution toutes les 5 minutes
SELECT cron.schedule(
    'release_expired_stock_cron',
    '*/5 * * * *',
    'SELECT public.release_expired_reservations();'
);


-- =========================================================================
-- 5. INDEXATION DE HAUTE PERFORMANCE
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_courier_id ON public.deliveries(courier_id);
CREATE INDEX IF NOT EXISTS idx_fht_donations_buffer_sealed ON public.fht_donations_buffer(is_sealed);
CREATE INDEX IF NOT EXISTS idx_stock_reservations_status_expires ON public.stock_reservations(status, expires_at);

COMMIT;
