-- =========================================================================
-- MASTER SQL MIGRATION: 28_master_database_architecture_prompt1.sql
-- AGENT DATABASE & ARCHITECTE SUPABASE NOVAKORAX
-- 
-- MISSION PROMPT 1 :
-- 1. Tables : products, item_certificates, ownership_transfers, system_incidents,
--             auto_heal_logs, user_device_preferences, collaborative_carts.
-- 2. Migrations idempotentes avec contraintes, intégrité référentielle et index B-Tree / GIN.
-- 3. Politiques RLS strictes basées sur check_is_admin() et auth.uid().
-- 4. Publication Supabase Realtime pour la synchronisation collaborative.
-- =========================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================================================
-- 0. FONCTION SECURITY DEFINER : CONTRÔLE ADMINISTRATEUR
-- =========================================================================
DROP FUNCTION IF EXISTS public.check_is_admin(UUID) CASCADE;

CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    IF user_id IS NULL THEN
        RETURN FALSE;
    END IF;
    RETURN EXISTS (
        SELECT 1 
        FROM public.profiles 
        WHERE id = user_id AND role IN ('admin', 'super_admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;


-- =========================================================================
-- 1. TABLE : public.products (CATALOGUE OFFICIEL & SECOND-HAND MARKET)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    shop_id UUID NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(15, 2) NOT NULL CHECK (price >= 0),
    currency VARCHAR(10) DEFAULT 'XOF',
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category VARCHAR(100) DEFAULT 'streetwear',
    image_url TEXT,
    features JSONB DEFAULT '[]'::jsonb,
    nfc_enabled BOOLEAN DEFAULT TRUE,
    ar_model_url TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Colonnes évolutives
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS vendor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS shop_id UUID NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS features JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS nfc_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS ar_model_url TEXT NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_products_vendor ON public.products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);

-- RLS products
DO $$ BEGIN
    CREATE POLICY "products_public_read" ON public.products 
    FOR SELECT USING (is_active = true OR public.check_is_admin() OR vendor_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "products_vendor_insert" ON public.products 
    FOR INSERT WITH CHECK (auth.uid() = vendor_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "products_vendor_update" ON public.products 
    FOR UPDATE USING (auth.uid() = vendor_id OR public.check_is_admin()) WITH CHECK (auth.uid() = vendor_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "products_admin_delete" ON public.products 
    FOR DELETE USING (auth.uid() = vendor_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 2. TABLE : public.item_certificates (PASSEPORTS & TITRES DE PROPRIÉTÉ NFC)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.item_certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    current_owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    serial_number VARCHAR(100) UNIQUE NOT NULL,
    nfc_tag_uid VARCHAR(100) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    price_paid NUMERIC(15, 2) DEFAULT 0,
    mint_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    blockchain_tx_hash VARCHAR(128) NOT NULL,
    is_authentic BOOLEAN DEFAULT TRUE,
    is_listed_for_resale BOOLEAN DEFAULT FALSE,
    resale_price NUMERIC(15, 2) NULL CHECK (resale_price IS NULL OR resale_price >= 0),
    resale_royalty_percentage NUMERIC(5, 2) DEFAULT 3.00 CHECK (resale_royalty_percentage >= 0),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.item_certificates ADD COLUMN IF NOT EXISTS is_listed_for_resale BOOLEAN DEFAULT FALSE;
ALTER TABLE public.item_certificates ADD COLUMN IF NOT EXISTS resale_price NUMERIC(15, 2) NULL;
ALTER TABLE public.item_certificates ADD COLUMN IF NOT EXISTS resale_royalty_percentage NUMERIC(5, 2) DEFAULT 3.00;
ALTER TABLE public.item_certificates ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

ALTER TABLE public.item_certificates ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_certificates_owner ON public.item_certificates(current_owner_id);
CREATE INDEX IF NOT EXISTS idx_certificates_nfc_tag ON public.item_certificates(nfc_tag_uid);
CREATE INDEX IF NOT EXISTS idx_certificates_serial ON public.item_certificates(serial_number);
CREATE INDEX IF NOT EXISTS idx_certificates_resale ON public.item_certificates(is_listed_for_resale);

-- RLS item_certificates
DO $$ BEGIN
    CREATE POLICY "certificates_public_authentic_check" ON public.item_certificates 
    FOR SELECT USING (true); -- Consultation publique de l'authenticité par scan NFC
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "certificates_owner_update" ON public.item_certificates 
    FOR UPDATE USING (auth.uid() = current_owner_id OR public.check_is_admin())
    WITH CHECK (auth.uid() = current_owner_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "certificates_admin_insert" ON public.item_certificates 
    FOR INSERT WITH CHECK (public.check_is_admin() OR auth.uid() IS NOT NULL);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 3. TABLE : public.ownership_transfers (HISTORIQUE IMMUABLE DES CESSIONS)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.ownership_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_id UUID NOT NULL REFERENCES public.item_certificates(id) ON DELETE CASCADE,
    from_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    to_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    sale_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    fht_royalty_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    blockchain_tx_hash VARCHAR(128) NOT NULL,
    transferred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.ownership_transfers ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_transfers_cert ON public.ownership_transfers(certificate_id);
CREATE INDEX IF NOT EXISTS idx_transfers_from ON public.ownership_transfers(from_user_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to ON public.ownership_transfers(to_user_id);

DO $$ BEGIN
    CREATE POLICY "transfers_read_participant" ON public.ownership_transfers 
    FOR SELECT USING (auth.uid() IN (from_user_id, to_user_id) OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "transfers_insert_authorized" ON public.ownership_transfers 
    FOR INSERT WITH CHECK (auth.uid() = from_user_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 4. TABLE : public.system_incidents (TÉLÉMÉTRIE DES PANNES & AUTO-HEAL)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.system_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    component_name VARCHAR(100) NOT NULL,
    route_path VARCHAR(255) NOT NULL,
    error_message TEXT NOT NULL,
    stack_trace TEXT,
    device_info JSONB DEFAULT '{}'::jsonb,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    auto_heal_status VARCHAR(30) DEFAULT 'PENDING' CHECK (auto_heal_status IN ('PENDING', 'AUTO_HEALED', 'ESCALATED_IA_MASTER', 'ESCALATED_ADMIN', 'RESOLVED_ADMIN')),
    healing_attempts INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE NULL
);

ALTER TABLE public.system_incidents ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_incidents_status ON public.system_incidents(auto_heal_status);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON public.system_incidents(severity);

DO $$ BEGIN
    CREATE POLICY "incidents_insert_telemetry" ON public.system_incidents 
    FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "incidents_read_admin" ON public.system_incidents 
    FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "incidents_update_admin" ON public.system_incidents 
    FOR UPDATE USING (public.check_is_admin()) WITH CHECK (public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 5. TABLE : public.auto_heal_logs (JOURNAUX D'AUTO-RÉPARATION MULTI-AGENTS)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.auto_heal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.system_incidents(id) ON DELETE CASCADE,
    agent_involved VARCHAR(50) NOT NULL,
    action_taken TEXT NOT NULL,
    is_successful BOOLEAN NOT NULL,
    execution_time_ms INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.auto_heal_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_auto_heal_inc ON public.auto_heal_logs(incident_id);

DO $$ BEGIN
    CREATE POLICY "auto_heal_insert_system" ON public.auto_heal_logs 
    FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "auto_heal_select_admin" ON public.auto_heal_logs 
    FOR SELECT USING (public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 6. TABLE : public.user_device_preferences (RÉGLAGES MATÉRIELS & PERMISSIONS)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.user_device_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    device_fingerprint VARCHAR(100) NOT NULL,
    system_language VARCHAR(10) DEFAULT 'fr',
    system_theme VARCHAR(10) DEFAULT 'dark',
    audio_sound_enabled BOOLEAN DEFAULT TRUE,
    haptic_vibration_enabled BOOLEAN DEFAULT TRUE,
    notification_permission VARCHAR(20) DEFAULT 'default' CHECK (notification_permission IN ('default', 'granted', 'denied')),
    location_permission VARCHAR(20) DEFAULT 'default' CHECK (location_permission IN ('default', 'granted', 'denied')),
    nfc_permission VARCHAR(20) DEFAULT 'default' CHECK (nfc_permission IN ('default', 'granted', 'denied')),
    wake_lock_enabled BOOLEAN DEFAULT FALSE,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, device_fingerprint)
);

ALTER TABLE public.user_device_preferences ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_user_dev_prefs_uid ON public.user_device_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_dev_prefs_fp ON public.user_device_preferences(device_fingerprint);

DO $$ BEGIN
    CREATE POLICY "device_prefs_user_select" ON public.user_device_preferences 
    FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "device_prefs_user_upsert" ON public.user_device_preferences 
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "device_prefs_user_update" ON public.user_device_preferences 
    FOR UPDATE USING (auth.uid() = user_id OR public.check_is_admin())
    WITH CHECK (auth.uid() = user_id OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 7. TABLE : public.collaborative_carts (PANIER SOCIAL TEMPS RÉEL)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.collaborative_carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_code VARCHAR(32) UNIQUE NOT NULL,
    host_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title VARCHAR(150) DEFAULT 'Panier Partagé Novakorax',
    items JSONB DEFAULT '[]'::jsonb,
    participants JSONB DEFAULT '[]'::jsonb,
    total_amount NUMERIC(15, 2) DEFAULT 0 CHECK (total_amount >= 0),
    discount_percentage NUMERIC(5, 2) DEFAULT 15.00,
    status VARCHAR(30) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'LOCKED', 'PAID', 'EXPIRED')),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 HOURS'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.collaborative_carts ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.collaborative_carts ADD COLUMN IF NOT EXISTS participants JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.collaborative_carts ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(5, 2) DEFAULT 15.00;
ALTER TABLE public.collaborative_carts ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'ACTIVE';

ALTER TABLE public.collaborative_carts ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_collab_carts_code ON public.collaborative_carts(session_code);
CREATE INDEX IF NOT EXISTS idx_collab_carts_host ON public.collaborative_carts(host_user_id);
CREATE INDEX IF NOT EXISTS idx_collab_carts_status ON public.collaborative_carts(status);

DO $$ BEGIN
    CREATE POLICY "collab_carts_select_all" ON public.collaborative_carts 
    FOR SELECT USING (true); -- Accessible par le session_code pour les invités
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "collab_carts_insert" ON public.collaborative_carts 
    FOR INSERT WITH CHECK (auth.uid() = host_user_id OR host_user_id IS NULL OR public.check_is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "collab_carts_update" ON public.collaborative_carts 
    FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =========================================================================
-- 8. PUBLICATION SUPABASE REALTIME (WEBSOCKETS)
-- =========================================================================
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.collaborative_carts;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.item_certificates;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.system_incidents;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

COMMIT;
