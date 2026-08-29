-- =========================================================================
-- SQL Migration: 47_order_payments_and_webhooks.sql
-- Module: Suivi des Paiements, Idempotence & Historique Webhooks
-- =========================================================================

BEGIN;

-- 1. CRÉATION DE LA TABLE ORDER_PAYMENTS
CREATE TABLE IF NOT EXISTS public.order_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id TEXT NOT NULL UNIQUE,
    order_id TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'paydunya',
    payment_status TEXT NOT NULL DEFAULT 'pending', -- ('pending', 'successful', 'failed', 'refunded')
    amount NUMERIC NOT NULL DEFAULT 0,
    currency TEXT DEFAULT 'XOF',
    card_last_four TEXT DEFAULT NULL,
    raw_response JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexation stratégique d'idempotence
CREATE INDEX IF NOT EXISTS idx_order_payments_trx ON public.order_payments(transaction_id);
CREATE INDEX IF NOT EXISTS idx_order_payments_order ON public.order_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_order_payments_status ON public.order_payments(payment_status);

-- 2. ACTIVATION DE LA SÉCURITÉ RLS
ALTER TABLE public.order_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read order payments" ON public.order_payments;
CREATE POLICY "Public read order payments" ON public.order_payments FOR SELECT USING (true);

DROP POLICY IF EXISTS "System insert order payments" ON public.order_payments;
CREATE POLICY "System insert order payments" ON public.order_payments FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "System update order payments" ON public.order_payments;
CREATE POLICY "System update order payments" ON public.order_payments FOR UPDATE USING (true);

-- 3. JOURNAL D'AUDIT
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM PAYMENTS MIGRATION',
    'Table order_payments & Indexation d''Idempotence créées avec succès',
    'Finances',
    'Succès',
    '{"features": ["Table order_payments", "Indexation Idempotence", "RLS Policies", "Support Webhook HMAC"]}'::jsonb
);

COMMIT;
