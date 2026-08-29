-- =========================================================================
-- SQL Migration: 46_promo_codes_system.sql
-- Module: Système Souverain de Codes Promo & Protection du Don FHT 2%
-- =========================================================================

BEGIN;

-- 1. CRÉATION DE LA TABLE PROMO_CODES
CREATE TABLE IF NOT EXISTS public.promo_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping')),
    discount_value NUMERIC NOT NULL DEFAULT 0,
    max_discount_amount NUMERIC DEFAULT NULL, -- Plafond max pour les remises en %
    min_order_amount NUMERIC DEFAULT 0, -- Montant minimum d'achat en FCFA
    valid_from TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    valid_until TIMESTAMPTZ DEFAULT (now() + INTERVAL '30 days'),
    max_redemptions INTEGER DEFAULT 100, -- Limite globale d'utilisations
    times_redeemed INTEGER DEFAULT 0,
    max_redemptions_per_user INTEGER DEFAULT 1,
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE DEFAULT NULL, -- NULL = Global Market Scope
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexation stratégique
CREATE INDEX IF NOT EXISTS idx_promo_code ON public.promo_codes(code);
CREATE INDEX IF NOT EXISTS idx_promo_active ON public.promo_codes(is_active);

-- 2. TABLE D'HISTORIQUE DES UTILISATIONS PAR COMPTE (PREVENTION DE LA FRAUDE)
CREATE TABLE IF NOT EXISTS public.promo_code_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    promo_code_id UUID REFERENCES public.promo_codes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    order_id TEXT NOT NULL,
    discount_applied NUMERIC NOT NULL,
    redeemed_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_promo_user_redemptions ON public.promo_code_redemptions(promo_code_id, user_id);

-- 3. POLITIQUES DE SÉCURITÉ RLS
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_code_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active promo codes" ON public.promo_codes;
CREATE POLICY "Public read active promo codes" ON public.promo_codes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read redemptions" ON public.promo_code_redemptions;
CREATE POLICY "Public read redemptions" ON public.promo_code_redemptions FOR SELECT USING (true);

-- 4. FONCTION RPC DE VALIDATION & CALCUL DU CODE PROMO (SANS TOUCHER AU DON FHT)
CREATE OR REPLACE FUNCTION public.validate_and_apply_promo_code(
    p_code TEXT,
    p_user_id UUID,
    p_order_amount NUMERIC,
    p_shop_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_promo RECORD;
    v_user_usage_count INTEGER;
    v_calculated_discount NUMERIC := 0;
    v_fht_donation NUMERIC := 0;
BEGIN
    -- Recherche du code promo actif
    SELECT * INTO v_promo 
    FROM public.promo_codes 
    WHERE UPPER(code) = UPPER(p_code) AND is_active = true;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Code promo inexistant ou inactif');
    END IF;

    -- Vérification des dates
    IF v_promo.valid_until IS NOT NULL AND v_promo.valid_until < now() THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Code promo expiré');
    END IF;

    -- Vérification du montant d'achat minimum
    IF p_order_amount < v_promo.min_order_amount THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Montant minimum d''achat non atteint (' || v_promo.min_order_amount || ' FCFA)');
    END IF;

    -- Vérification du quota global
    IF v_promo.max_redemptions IS NOT NULL AND v_promo.times_redeemed >= v_promo.max_redemptions THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Quota maximum d''utilisations atteint pour ce code');
    END IF;

    -- Vérification du quota par utilisateur
    SELECT COUNT(*) INTO v_user_usage_count 
    FROM public.promo_code_redemptions 
    WHERE promo_code_id = v_promo.id AND user_id = p_user_id;

    IF v_user_usage_count >= v_promo.max_redemptions_per_user THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Vous avez déjà utilisé ce code promo');
    END IF;

    -- Vérification du Scope (Global vs Boutique Spécifique)
    IF v_promo.shop_id IS NOT NULL AND (p_shop_id IS NULL OR v_promo.shop_id <> p_shop_id) THEN
        RETURN jsonb_build_object('valid', false, 'message', 'Ce code promo est réservé à une boutique partenaire spécifique');
    END IF;

    -- CALCUL DE LA REMISE SANS RÉDUIRE LE DON FHT
    -- Note : Le Don FHT est calculé à 2% sur la valeur initiale brut p_order_amount
    v_fht_donation := ROUND(p_order_amount * 0.02);

    IF v_promo.discount_type = 'percentage' THEN
        v_calculated_discount := ROUND((p_order_amount * v_promo.discount_value) / 100);
        IF v_promo.max_discount_amount IS NOT NULL AND v_calculated_discount > v_promo.max_discount_amount THEN
            v_calculated_discount := v_promo.max_discount_amount;
        END IF;
    ELSIF v_promo.discount_type = 'fixed_amount' THEN
        v_calculated_discount := v_promo.discount_value;
    ELSIF v_promo.discount_type = 'free_shipping' THEN
        v_calculated_discount := 3000; -- Valeur forfaitaire de livraison gratuite
    END IF;

    IF v_calculated_discount > p_order_amount THEN
        v_calculated_discount := p_order_amount;
    END IF;

    RETURN jsonb_build_object(
        'valid', true,
        'code', v_promo.code,
        'discount_type', v_promo.discount_type,
        'discount_amount', v_calculated_discount,
        'fht_donation_preserved', v_fht_donation,
        'message', 'Code promo appliqué avec succès ! Don FHT 2% intégralement préservé.'
    );
END;
$$;

-- 5. INSERTION DE CODES PROMO PAR DÉFAUT POUR NOVAKORAX
INSERT INTO public.promo_codes (code, discount_type, discount_value, min_order_amount, max_redemptions)
VALUES 
    ('NOVAKORAX2026', 'fixed_amount', 5000, 15000, 1000),
    ('FHT15', 'percentage', 15, 20000, 500),
    ('FREESHIP', 'free_shipping', 3000, 10000, 200)
ON CONFLICT (code) DO NOTHING;

-- 6. JOURNAL D'AUDIT
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM PROMO CODES',
    'Système de Codes Promo & Protection FHT 2% déployé avec succès',
    'Promotion',
    'Succès',
    '{"features": ["Codes %, Fixes & Livraison Gratuite", "RPC Validation Supabase", "Protection Don FHT 2%", "Limites d''utilisation"]}'::jsonb
);

COMMIT;
