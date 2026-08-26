-- SQL Migration: 32_courier_earnings_wallets.sql
-- Module: Portefeuilles Coursiers, Historique des Gains et Versement Automatique des Redevances FHT

BEGIN;

-- =========================================================================
-- 1. ENRICHISSEMENT DES TABLES EXISTANTES
-- =========================================================================

-- Ajout des frais de course sur les livraisons
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(12, 2) DEFAULT 1500.00 CHECK (delivery_fee >= 0);

-- Ajout des soldes financiers sur les coursiers
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS balance NUMERIC(12, 2) DEFAULT 0.00 CHECK (balance >= 0);
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS total_earned NUMERIC(12, 2) DEFAULT 0.00 CHECK (total_earned >= 0);

-- Commentaires de documentation
COMMENT ON COLUMN public.deliveries.delivery_fee IS 'Tarif de la course payé au livreur.';
COMMENT ON COLUMN public.couriers.balance IS 'Solde actuel disponible pour retrait par le livreur.';
COMMENT ON COLUMN public.couriers.total_earned IS 'Cumul historique des gains du livreur.';


-- =========================================================================
-- 2. TABLE: courier_transactions (Traces financières des livreurs)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.courier_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    courier_id UUID NOT NULL REFERENCES public.couriers(id) ON DELETE CASCADE,
    delivery_id UUID REFERENCES public.deliveries(id) ON DELETE SET NULL,
    amount NUMERIC(12, 2) NOT NULL, -- Positif pour les gains, négatif pour les retraits
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('delivery_fee', 'tip', 'bonus', 'withdrawal')),
    status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS sur courier_transactions
ALTER TABLE public.courier_transactions ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour courier_transactions
DROP POLICY IF EXISTS "Couriers can read their own transactions" ON public.courier_transactions;
CREATE POLICY "Couriers can read their own transactions"
ON public.courier_transactions FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.couriers 
        WHERE id = courier_transactions.courier_id AND profile_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Admins can manage all courier transactions" ON public.courier_transactions;
CREATE POLICY "Admins can manage all courier transactions"
ON public.courier_transactions FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- Indexation pour les performances
CREATE INDEX IF NOT EXISTS idx_courier_transactions_courier_id ON public.courier_transactions(courier_id);
CREATE INDEX IF NOT EXISTS idx_courier_transactions_created_at ON public.courier_transactions(created_at);


-- =========================================================================
-- 3. TRIGGER & LOGIQUE DE CRÉDIT AUTOMATIQUE ET TRANSITION SOLIDAIRE FHT
-- =========================================================================

CREATE OR REPLACE FUNCTION public.handle_courier_delivery_completion()
RETURNS TRIGGER AS $$
DECLARE
    v_courier_profile_id UUID;
    v_donor_name TEXT;
    v_donation_amount NUMERIC(12, 2);
BEGIN
    -- On n'exécute le crédit que lorsque le statut passe à 'delivered'
    IF NEW.status = 'delivered' AND (OLD.status IS NULL OR OLD.status != 'delivered') THEN
        
        -- 1. Vérifier si un coursier est associé à cette livraison
        IF NEW.courier_id IS NULL THEN
            RETURN NEW;
        END IF;

        -- Récupérer le profile_id du coursier pour le score karma et notifications
        SELECT profile_id INTO v_courier_profile_id
        FROM public.couriers
        WHERE id = NEW.courier_id;

        -- 2. Mettre à jour le solde et les gains cumulés du coursier
        UPDATE public.couriers
        SET 
            balance = balance + NEW.delivery_fee,
            total_earned = total_earned + NEW.delivery_fee,
            total_deliveries = total_deliveries + 1
        WHERE id = NEW.courier_id;

        -- 3. Enregistrer la transaction de crédit
        INSERT INTO public.courier_transactions (
            courier_id,
            delivery_id,
            amount,
            transaction_type,
            status,
            details
        ) VALUES (
            NEW.courier_id,
            NEW.id,
            NEW.delivery_fee,
            'delivery_fee',
            'completed',
            jsonb_build_object(
                'order_number', NEW.order_number,
                'msg', 'Règlement de course automatique'
            )
        );

        -- 4. Attribution de points de Karma Novakorax et mise à jour du Korax Score du coursier
        IF v_courier_profile_id IS NOT NULL THEN
            UPDATE public.profiles
            SET 
                karma_points = COALESCE(karma_points, 0) + 10,
                korax_score = COALESCE(korax_score, 100) + 5
            WHERE id = v_courier_profile_id;
        END IF;

        -- 5. Gestion des versements solidaires FHT
        v_donation_amount := COALESCE(NEW.donation_amount, 1000.00); -- redevance par défaut de 1000 FCFA si nulle

        -- Si la livraison est liée à un micro-don FHT
        IF NEW.foundation_micro_donation = true OR NEW.donation_amount > 0 THEN
            -- Récupération du nom du coursier ou client pour le registre
            SELECT COALESCE(name, 'Coursier Novakorax') INTO v_donor_name
            FROM public.couriers
            WHERE id = NEW.courier_id;

            -- Insertion dans le buffer solidaire FHT pour scellement ultérieur dans la blockchain d'impact
            INSERT INTO public.fht_donations_buffer (
                donor_name,
                amount,
                user_id,
                is_sealed
            ) VALUES (
                v_donor_name || ' (Redevance Course ' || NEW.order_number || ')',
                v_donation_amount,
                v_courier_profile_id,
                false
            );
        END IF;

        -- 6. Audit log de l'événement financier
        INSERT INTO public.audit_logs (
            action_type,
            entity_type,
            entity_id,
            actor_id,
            details
        ) VALUES (
            'COURIER_EARNING_CREDITED',
            'couriers',
            NEW.courier_id::TEXT,
            v_courier_profile_id,
            jsonb_build_object(
                'delivery_id', NEW.id,
                'order_number', NEW.order_number,
                'amount_fcfa', NEW.delivery_fee,
                'donation_fht_fcfa', v_donation_amount
            )
        );

    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enregistrer le déclencheur
DROP TRIGGER IF EXISTS trg_courier_delivery_completion ON public.deliveries;
CREATE TRIGGER trg_courier_delivery_completion
    AFTER UPDATE ON public.deliveries
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_courier_delivery_completion();

COMMIT;
