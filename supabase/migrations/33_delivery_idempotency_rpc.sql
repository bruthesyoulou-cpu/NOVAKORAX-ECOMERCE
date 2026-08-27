-- SQL Migration: 33_delivery_idempotency_rpc.sql
-- Module: Validation de livraison avec clé d'idempotency pour éviter les doublons

BEGIN;

-- Table de registre des clés d'idempotence traitées
CREATE TABLE IF NOT EXISTS public.processed_idempotency_keys (
    idempotency_key TEXT PRIMARY KEY,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.processed_idempotency_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated reads on idempotency keys"
ON public.processed_idempotency_keys FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow public insert on idempotency keys"
ON public.processed_idempotency_keys FOR INSERT
WITH CHECK (true);

-- Fonction de validation de livraison idempotente
CREATE OR REPLACE FUNCTION public.confirm_delivery_with_idempotency(
    p_order_number TEXT,
    p_signature_svg TEXT,
    p_idempotency_key TEXT,
    p_courier_id UUID,
    p_photo_uri TEXT DEFAULT ''
)
RETURNS BOOLEAN AS $$
DECLARE
    v_delivery_id UUID;
    v_delivery_status TEXT;
BEGIN
    -- 1. Vérification de la clé d'idempotence
    IF EXISTS (
        SELECT 1 FROM public.processed_idempotency_keys 
        WHERE idempotency_key = p_idempotency_key
    ) THEN
        -- Déjà traité
        RETURN TRUE;
    END IF;

    -- Enregistrer la clé d'idempotence immédiatement
    INSERT INTO public.processed_idempotency_keys (idempotency_key)
    VALUES (p_idempotency_key);

    -- 2. Récupérer la livraison associée
    SELECT id, status INTO v_delivery_id, v_delivery_status
    FROM public.deliveries
    WHERE order_number = p_order_number;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Livraison avec la référence % introuvable.', p_order_number;
    END IF;

    -- Si la livraison est déjà marquée comme livrée, on termine avec succès
    IF v_delivery_status = 'delivered' THEN
        RETURN TRUE;
    END IF;

    -- 3. Mettre à jour la livraison de façon atomique
    UPDATE public.deliveries
    SET
        status = 'delivered',
        signature_svg = p_signature_svg,
        signature_timestamp = timezone('utc', now()),
        signature_ip = '127.0.0.1',
        photo_uri = COALESCE(NULLIF(p_photo_uri, ''), photo_uri),
        courier_id = COALESCE(p_courier_id, courier_id),
        updated_at = timezone('utc', now())
    WHERE id = v_delivery_id;

    RETURN TRUE;
EXCEPTION
    WHEN unique_violation THEN
        -- En cas de conflit sur processed_idempotency_keys, on renvoie simplement vrai
        RETURN TRUE;
    WHEN OTHERS THEN
        RAISE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
