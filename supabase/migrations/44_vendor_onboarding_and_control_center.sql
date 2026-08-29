-- =========================================================================
-- SQL Migration: 44_vendor_onboarding_and_control_center.sql
-- Module: Tunnel Vendeur 2 Volets, Abonnements Dépliants & Centre de Contrôle
-- =========================================================================

BEGIN;

-- 1. EXTENSIONS ET COLONNES REQUISES POUR SHOPS ET SUBSCRIPTIONS
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS owner_id UUID;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS shop_name TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS pickup_address TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS banner_url TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS kyc_url TEXT;
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'particulier';
ALTER TABLE IF EXISTS public.shops ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending_approval';

-- 2. TABLE SHOP SUBSCRIPTIONS POUR HISTORIQUE ET SUIVI DES PAIEMENTS WAVE / ORANGE MONEY
CREATE TABLE IF NOT EXISTS public.shop_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL DEFAULT 'particulier',
    monthly_price NUMERIC DEFAULT 0,
    payment_method TEXT DEFAULT 'wave',
    payment_status TEXT DEFAULT 'completed',
    fht_contribution NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. POLITIQUES DE SÉCURITÉ RLS SUR SHOP SUBSCRIPTIONS
ALTER TABLE public.shop_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read subscriptions" ON public.shop_subscriptions;
CREATE POLICY "Public read subscriptions" ON public.shop_subscriptions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users create subscriptions" ON public.shop_subscriptions;
CREATE POLICY "Users create subscriptions" ON public.shop_subscriptions FOR INSERT WITH CHECK (true);

-- 4. INSERTION JOURNAL D'AUDIT
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM VENDOR ONBOARDING',
    'Schéma Tunnel Vendeur 2 Volets & Abonnements appliqué avec succès',
    'Marchand',
    'Succès',
    '{"features": ["Tunnel 2 Volets", "Abonnements Dépliants 3D", "Paiement Wave/OM", "Centre de Contrôle"]}'::jsonb
);

COMMIT;
