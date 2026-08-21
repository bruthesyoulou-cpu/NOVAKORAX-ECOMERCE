-- SQL Migration: 20_user_payment_methods.sql
-- Module: Modes de paiement par défaut pour l'Achat 1-Clic

CREATE TABLE IF NOT EXISTS public.user_payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('stripe', 'wave', 'orange_money', 'mtn_money')),
    card_brand TEXT,
    card_last4 TEXT,
    phone_number TEXT,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation de RLS
ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_payment_methods FORCE ROW LEVEL SECURITY;

-- Politiques RLS
DROP POLICY IF EXISTS "Users can manage their own payment methods" ON public.user_payment_methods;
CREATE POLICY "Users can manage their own payment methods"
ON public.user_payment_methods FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all payment methods" ON public.user_payment_methods;
CREATE POLICY "Admins can view all payment methods"
ON public.user_payment_methods FOR SELECT
USING (public.check_is_admin(auth.uid()));

-- Index
CREATE INDEX IF NOT EXISTS idx_user_payment_methods_user_id ON public.user_payment_methods(user_id);

-- Déclencheur pour mise à jour de l'horodatage
DROP TRIGGER IF EXISTS set_user_payment_methods_timestamp ON public.user_payment_methods;
CREATE TRIGGER set_user_payment_methods_timestamp
    BEFORE UPDATE ON public.user_payment_methods
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

-- Enrichissement de order_items pour stocker les variantes choisies lors de l'achat
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS size TEXT;
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS color TEXT;

