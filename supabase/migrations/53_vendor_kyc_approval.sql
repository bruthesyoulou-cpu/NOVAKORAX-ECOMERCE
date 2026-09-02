-- ==============================================================================
-- SQL Migration: 53_vendor_kyc_approval.sql
-- Module: MODULE #10 — SAS D'APPROBATION MARCHAND & KYC ARBITRATION
-- ==============================================================================

BEGIN;

-- 1. Sécuriser le Bucket kyc-documents (Privé)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('kyc-documents', 'kyc-documents', false) 
ON CONFLICT (id) DO NOTHING;

-- 2. Création ou mise à jour de la table vendor_shops
CREATE TABLE IF NOT EXISTS public.vendor_shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ajout sécurisé des colonnes nécessaires (sans casser la table si elle existe)
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS pickup_address TEXT;
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS subscription_plan VARCHAR(50) DEFAULT 'Basic 10k';
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pending';
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS kyc_document_path TEXT;
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS ai_score_percent INTEGER DEFAULT 0;
ALTER TABLE public.vendor_shops ADD COLUMN IF NOT EXISTS ai_summary TEXT;

ALTER TABLE public.vendor_shops ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin full access on vendor shops" ON public.vendor_shops;
CREATE POLICY "Admin full access on vendor shops" ON public.vendor_shops FOR ALL USING (true);

-- 3. Fonction RPC : Approuver la boutique
CREATE OR REPLACE FUNCTION public.approve_vendor_shop(p_shop_id UUID, p_admin_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.vendor_shops
    SET status = 'active', updated_at = NOW()
    WHERE id = p_shop_id AND status = 'pending';

    -- Note: On pourrait ajouter un log d'audit ici si la table audit_logs existe
    RETURN FOUND;
END;
$$;

-- 4. Fonction RPC : Rejeter la boutique avec motif
CREATE OR REPLACE FUNCTION public.reject_vendor_shop(p_shop_id UUID, p_admin_id UUID, p_reason TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.vendor_shops
    SET status = 'rejected', updated_at = NOW(), ai_summary = p_reason
    WHERE id = p_shop_id AND status = 'pending';

    RETURN FOUND;
END;
$$;

COMMIT;
