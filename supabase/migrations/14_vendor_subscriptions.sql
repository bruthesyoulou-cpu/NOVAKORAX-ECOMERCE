-- SQL Migration: 14_vendor_subscriptions.sql
-- Module: Abonnements Vendeurs en FCFA & Retrocession automatique de 2% vers la Fondation Heaven Terrence (FHT)

-- 1. TABLE: vendor_subscriptions
CREATE TABLE IF NOT EXISTS public.vendor_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_tier TEXT NOT NULL CHECK (plan_tier IN ('free', 'basic', 'pro', 'premium', 'vip')),
    price_fcfa NUMERIC NOT NULL CHECK (price_fcfa >= 0),
    fht_donation_amount NUMERIC NOT NULL DEFAULT 0 CHECK (fht_donation_amount >= 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.vendor_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_subscriptions FORCE ROW LEVEL SECURITY;

-- Index pour les requetes de filtrage et d'administration
CREATE INDEX IF NOT EXISTS idx_vendor_subscriptions_vendor_id ON public.vendor_subscriptions(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_subscriptions_status ON public.vendor_subscriptions(status);

-- Politiques RLS
CREATE POLICY "Allow public select for vendor subscriptions" ON public.vendor_subscriptions
    FOR SELECT USING (true);

CREATE POLICY "Allow vendors to view their own subscription" ON public.vendor_subscriptions
    FOR SELECT USING (auth.uid() = vendor_id OR public.check_is_admin(auth.uid()));

CREATE POLICY "Restrict updates/deletes to admins" ON public.vendor_subscriptions
    FOR ALL USING (public.check_is_admin(auth.uid()));


-- 2. PROCÉDURE TRANSACTIONNELLE : process_vendor_subscription
-- SECURITY DEFINER permet d'outrepasser RLS pour l'insertion de dons et de logs
CREATE OR REPLACE FUNCTION public.process_vendor_subscription(
    p_vendor_id UUID,
    p_plan_tier TEXT,
    p_amount_fcfa NUMERIC
)
RETURNS UUID AS $$
DECLARE
    v_donation_amount NUMERIC;
    v_expires_at TIMESTAMP WITH TIME ZONE;
    v_donor_name TEXT;
    v_subscription_id UUID;
BEGIN
    -- A. Calcul du don de 2% pour la Fondation Heaven Terrence
    v_donation_amount := p_amount_fcfa * 0.02;
    
    -- Date d'expiration (1 mois)
    v_expires_at := now() + INTERVAL '1 month';

    -- B. Insertion ou mise a jour de l'abonnement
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
        expires_at = EXCLUDED.expires_at,
        updated_at = now()
    RETURNING id INTO v_subscription_id;

    -- C. Mise a jour du plan d'abonnement sur la boutique (table shops) liee au vendeur
    UPDATE public.shops
    SET subscription_plan = p_plan_tier
    WHERE owner_id = p_vendor_id;

    -- D. Si le don > 0, insertion immediate dans le buffer des dons FHT
    IF v_donation_amount > 0 THEN
        -- Recuperation du nom du donateur pour la blockchain d'impact
        SELECT COALESCE(first_name || ' ' || last_name, nickname, 'Marchand Novakorax')
        INTO v_donor_name
        FROM public.profiles
        WHERE id = p_vendor_id;

        INSERT INTO public.fht_donations_buffer (
            user_id,
            donor_name,
            amount,
            project_id
        ) VALUES (
            p_vendor_id,
            COALESCE(v_donor_name, 'Marchand Novakorax'),
            v_donation_amount,
            NULL -- Don general FHT non affecte par defaut
        );
    END IF;

    -- E. Journalisation dans les logs d'audit
    INSERT INTO public.audit_logs (
        user_id,
        action,
        category,
        status,
        details
    ) VALUES (
        p_vendor_id,
        'Souscription d’un nouvel abonnement vendeur : ' || p_plan_tier,
        'Finances',
        'Succès',
        jsonb_build_object(
            'plan_tier', p_plan_tier,
            'price_fcfa', p_amount_fcfa,
            'donation_amount_fcfa', v_donation_amount,
            'expires_at', v_expires_at
        )
    );

    RETURN v_subscription_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. TIMESTAMPS AUTOMATIQUES
CREATE TRIGGER set_vendor_subscriptions_timestamp
    BEFORE UPDATE ON public.vendor_subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
