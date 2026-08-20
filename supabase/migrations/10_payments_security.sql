-- SQL Migration: 10_payments_security.sql
-- Module: Paiements Sécurisés PCI-DSS, Idempotence & Finalisation de Commandes Collaboratives

-- 1. CRÉATION DE LA TABLE processed_payment_events (Idempotence anti-rejeu)
CREATE TABLE IF NOT EXISTS public.processed_payment_events (
    event_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL CHECK (provider IN ('stripe', 'wave', 'orange_money', 'mtn_money')),
    status TEXT NOT NULL DEFAULT 'processed' CHECK (status IN ('processed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation de RLS sur processed_payment_events
ALTER TABLE public.processed_payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processed_payment_events FORCE ROW LEVEL SECURITY;

-- Politique RLS pour processed_payment_events : Seuls les admins ou service_role ont accès
DROP POLICY IF EXISTS "processed_payment_events_admin_policy" ON public.processed_payment_events;
CREATE POLICY "processed_payment_events_admin_policy" ON public.processed_payment_events
FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- 2. ALTÉRATION DE LA TABLE orders POUR LIER LES PAIEMENTS ET LES PANIER
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cart_id UUID REFERENCES public.carts(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_intent_id TEXT UNIQUE;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS provider TEXT CHECK (provider IN ('stripe', 'wave', 'orange_money', 'mtn_money'));
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS donation_amount NUMERIC(12, 2) DEFAULT 0.00 CHECK (donation_amount >= 0);

-- Index pour accélérer la recherche et la validation d'idempotence sur orders
CREATE INDEX IF NOT EXISTS idx_orders_payment_intent_id ON public.orders(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_orders_cart_id ON public.orders(cart_id);

-- 3. CRÉATION DE LA TABLE order_items
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index sur order_items
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

-- Activation de RLS sur order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items FORCE ROW LEVEL SECURITY;

-- Politiques RLS pour order_items
DROP POLICY IF EXISTS "order_items_strict_policy" ON public.order_items;
CREATE POLICY "order_items_strict_policy" ON public.order_items
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.orders 
        WHERE id = order_items.order_id 
          AND (user_id = auth.uid() OR public.check_is_admin(auth.uid()))
    )
);

DROP POLICY IF EXISTS "order_items_admin_policy" ON public.order_items;
CREATE POLICY "order_items_admin_policy" ON public.order_items
FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- 4. PROCÉDURE PL/PGSQL : finalize_collaborative_order
-- S'exécute en SECURITY DEFINER (avec les droits de service_role) pour outrepasser RLS de manière contrôlée
CREATE OR REPLACE FUNCTION public.finalize_collaborative_order(
    p_cart_id UUID,
    p_payment_intent_id TEXT,
    p_provider TEXT,
    p_donation_amount NUMERIC DEFAULT 0,
    p_project_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_order_id UUID;
    v_host_user_id UUID;
    v_total_amount NUMERIC(12, 2) := 0;
    v_subtotal NUMERIC(12, 2) := 0;
    v_cart_status TEXT;
    v_item RECORD;
    v_donor_name TEXT;
BEGIN
    -- A. IDEMPOTENCE STRICTE : Vérifier si le paiement a déjà été traité
    IF EXISTS (
        SELECT 1 FROM public.processed_payment_events 
        WHERE event_id = p_payment_intent_id
    ) THEN
        -- Si l'événement a déjà été traité, on retourne la commande déjà créée pour ce paiement
        SELECT id INTO v_order_id 
        FROM public.orders 
        WHERE payment_intent_id = p_payment_intent_id;
        
        RETURN v_order_id;
    END IF;

    -- B. VERROUILLAGE DU PANIER (Pessimistic Locking pour éviter les races conditions)
    SELECT host_user_id, status 
    INTO v_host_user_id, v_cart_status
    FROM public.carts
    WHERE id = p_cart_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Panier collaboratif introuvable (ID: %)', p_cart_id;
    END IF;

    -- C. Si le panier est déjà complété, on renvoie la commande existante
    IF v_cart_status = 'completed' THEN
        SELECT id INTO v_order_id 
        FROM public.orders 
        WHERE cart_id = p_cart_id;
        
        RETURN v_order_id;
    END IF;

    -- D. CALCUL DU SOUS-TOTAL CÔTÉ SERVEUR (Protection contre la falsification des prix)
    SELECT COALESCE(SUM(ci.quantity * p.price), 0)
    INTO v_subtotal
    FROM public.cart_items ci
    JOIN public.products p ON ci.product_id = p.id
    WHERE ci.cart_id = p_cart_id;

    IF v_subtotal = 0 THEN
        RAISE EXCEPTION 'Le panier collaboratif est vide ou invalide.';
    END IF;

    -- Le total de la commande est le sous-total strict + le don pour la fondation
    v_total_amount := v_subtotal + COALESCE(p_donation_amount, 0);

    -- E. CRÉATION DE LA COMMANDE GLOBALE
    INSERT INTO public.orders (
        user_id,
        cart_id,
        payment_intent_id,
        provider,
        total_amount,
        donation_amount,
        status
    ) VALUES (
        v_host_user_id,
        p_cart_id,
        p_payment_intent_id,
        p_provider,
        v_total_amount,
        COALESCE(p_donation_amount, 0),
        'Payé'
    ) RETURNING id INTO v_order_id;

    -- F. TRANSFERT DES ARTICLES DU PANIER VERS LES DÉTAILS DE LA COMMANDE & ENREGISTREMENT DES RÉSERVATIONS
    FOR v_item IN 
        SELECT ci.product_id, ci.quantity, p.price, ci.added_by
        FROM public.cart_items ci
        JOIN public.products p ON ci.product_id = p.id
        WHERE ci.cart_id = p_cart_id
    LOOP
        -- Insertion dans order_items
        INSERT INTO public.order_items (
            order_id,
            product_id,
            quantity,
            price
        ) VALUES (
            v_order_id,
            v_item.product_id,
            v_item.quantity,
            v_item.price
        );

        -- Validation et transition de la réservation de stock à 'completed'
        -- afin de prévenir toute expiration ou restockage erroné par le cron de nettoyage
        UPDATE public.stock_reservations
        SET status = 'completed'
        WHERE product_id = v_item.product_id
          AND user_id = COALESCE(v_item.added_by, v_host_user_id)
          AND status = 'reserved';
    END LOOP;

    -- G. ENREGISTREMENT DU DON DANS LE BUFFER SOLIDAIRE FHT
    IF COALESCE(p_donation_amount, 0) > 0 THEN
        -- Récupération du nom du donateur pour la blockchain d'impact
        SELECT COALESCE(first_name || ' ' || last_name, nickname, 'Donateur Anonyme')
        INTO v_donor_name
        FROM public.profiles
        WHERE id = v_host_user_id;

        INSERT INTO public.fht_donations_buffer (
            user_id,
            donor_name,
            amount,
            project_id,
            order_id
        ) VALUES (
            v_host_user_id,
            COALESCE(v_donor_name, 'Donateur Anonyme'),
            p_donation_amount,
            p_project_id,
            v_order_id
        );
    END IF;

    -- H. ENREGISTREMENT DE L'ÉVÉNEMENT DE PAIEMENT DANS LA TABLE D'IDEMPOTENCE
    INSERT INTO public.processed_payment_events (
        event_id,
        provider,
        status
    ) VALUES (
        p_payment_intent_id,
        p_provider,
        'processed'
    );

    -- I. MARQUAGE DU PANIER COLLABORATIF COMME CLOS
    UPDATE public.carts
    SET status = 'completed'
    WHERE id = p_cart_id;

    -- J. AUDIT LOG (Régulation PCI-DSS & traçabilité des transactions)
    INSERT INTO public.audit_logs (
        user_id,
        action,
        category,
        status,
        details
    ) VALUES (
        v_host_user_id,
        'Finalisation de la commande collaborative via webhook de paiement',
        'Paiement',
        'Succès',
        jsonb_build_object(
            'cart_id', p_cart_id,
            'order_id', v_order_id,
            'total_amount', v_total_amount,
            'donation_amount', p_donation_amount,
            'payment_intent_id', p_payment_intent_id,
            'provider', p_provider
        )
    );

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
