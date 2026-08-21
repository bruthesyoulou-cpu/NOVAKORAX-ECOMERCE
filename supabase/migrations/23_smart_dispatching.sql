-- SQL Migration: 23_smart_dispatching.sql
-- Module: Moteur d'Attribution Intelligente (Smart Dispatching) & Cycle Complet des Statuts

-- =========================================================================
-- 1. EXTENSION DES STATUTS DE LIVRAISON
-- =========================================================================
-- Mise à jour de la contrainte de statut pour inclure le cycle complet
ALTER TABLE public.deliveries DROP CONSTRAINT IF EXISTS deliveries_status_check;
ALTER TABLE public.deliveries ADD CONSTRAINT deliveries_status_check
    CHECK (status IN (
        'pending',          -- Commande créée, non encore assignée
        'pending_pickup',   -- Assignée au livreur, en route vers la boutique
        'picked_up',        -- Colis récupéré auprès du vendeur
        'in_transit',       -- En route vers le client (GPS diffusé)
        'arrived',          -- Livreur arrivé au domicile du client
        'delivered',        -- Livraison confirmée (QR code + signature)
        'cancelled',        -- Commande annulée
        'failed'            -- Échec de livraison (client absent, adresse incorrecte)
    ));

-- Colonnes supplémentaires pour le cycle de statut
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS pickup_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS in_transit_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS arrived_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS qr_hmac_hash TEXT;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS estimated_duration_min INTEGER;
ALTER TABLE public.deliveries ADD COLUMN IF NOT EXISTS distance_km NUMERIC(8, 3);

-- =========================================================================
-- 2. COLONNES GPS DANS couriers (Si pas déjà existantes)
-- =========================================================================
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT false;
ALTER TABLE public.couriers ADD COLUMN IF NOT EXISTS vehicle_type TEXT DEFAULT 'scooter'
    CHECK (vehicle_type IN ('velo', 'scooter', 'voiture', 'autre'));

-- =========================================================================
-- 3. FONCTION HAVERSINE : Calcul de distance entre 2 coordonnées GPS
-- =========================================================================
CREATE OR REPLACE FUNCTION public.haversine_km(
    lat1 NUMERIC, lon1 NUMERIC,
    lat2 NUMERIC, lon2 NUMERIC
)
RETURNS NUMERIC AS $$
DECLARE
    R CONSTANT NUMERIC := 6371; -- Rayon de la Terre en km
    dlat NUMERIC;
    dlon NUMERIC;
    a NUMERIC;
    c NUMERIC;
BEGIN
    dlat := radians(lat2 - lat1);
    dlon := radians(lon2 - lon1);
    a := sin(dlat / 2) ^ 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ^ 2;
    c := 2 * asin(sqrt(a));
    RETURN ROUND((R * c)::NUMERIC, 3);
END;
$$ LANGUAGE plpgsql IMMUTABLE;


-- =========================================================================
-- 4. PROCÉDURE : assign_orders_by_perimeter
--    Attribution automatique des commandes par périmètre géographique
-- =========================================================================
CREATE OR REPLACE FUNCTION public.assign_orders_by_perimeter(
    p_radius_km NUMERIC DEFAULT 5.0
)
RETURNS TABLE (
    delivery_id UUID,
    order_number TEXT,
    assigned_courier_id UUID,
    courier_name TEXT,
    distance_to_shop_km NUMERIC,
    estimated_duration_min INTEGER
) AS $$
DECLARE
    v_delivery RECORD;
    v_courier  RECORD;
BEGIN
    -- Parcourir toutes les commandes non assignées (statut 'pending')
    FOR v_delivery IN
        SELECT
            d.id,
            d.order_number,
            d.shop_id,
            s.current_latitude  AS shop_lat,
            s.current_longitude AS shop_lon
        FROM public.deliveries d
        JOIN public.shops s ON s.id = d.shop_id
        WHERE d.status = 'pending'
          AND d.courier_id IS NULL
          AND s.current_latitude IS NOT NULL
          AND s.current_longitude IS NOT NULL
    LOOP
        -- Chercher le coursier disponible le plus proche dans le rayon
        SELECT
            c.id,
            c.name,
            c.vehicle_type,
            public.haversine_km(
                v_delivery.shop_lat, v_delivery.shop_lon,
                c.current_latitude,  c.current_longitude
            ) AS dist_km
        INTO v_courier
        FROM public.couriers c
        WHERE c.is_online = true
          AND c.status = 'active'
          AND c.current_latitude IS NOT NULL
          AND c.current_longitude IS NOT NULL
          AND public.haversine_km(
              v_delivery.shop_lat, v_delivery.shop_lon,
              c.current_latitude,  c.current_longitude
          ) <= p_radius_km
        ORDER BY dist_km ASC
        LIMIT 1;

        -- Si un coursier est trouvé, on lui attribue la commande
        IF v_courier IS NOT NULL THEN
            UPDATE public.deliveries
            SET
                courier_id               = v_courier.id,
                status                   = 'pending_pickup',
                distance_km              = v_courier.dist_km,
                estimated_duration_min   = CEIL((v_courier.dist_km / 30.0) * 60)::INTEGER
            WHERE id = v_delivery.id;

            -- Marquer le coursier comme occupé
            UPDATE public.couriers
            SET status = 'busy'
            WHERE id = v_courier.id;

            -- Retourner la ligne de résultat
            delivery_id             := v_delivery.id;
            order_number            := v_delivery.order_number;
            assigned_courier_id     := v_courier.id;
            courier_name            := v_courier.name;
            distance_to_shop_km     := v_courier.dist_km;
            estimated_duration_min  := CEIL((v_courier.dist_km / 30.0) * 60)::INTEGER;
            RETURN NEXT;
        END IF;
    END LOOP;

    RETURN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =========================================================================
-- 5. FONCTION : transition_delivery_status
--    Change le statut d'une livraison et horodate l'étape
-- =========================================================================
CREATE OR REPLACE FUNCTION public.transition_delivery_status(
    p_delivery_id UUID,
    p_new_status  TEXT,
    p_courier_id  UUID DEFAULT NULL,
    p_qr_hash     TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_delivery RECORD;
    v_valid_transitions TEXT[][] := ARRAY[
        ARRAY['pending',        'pending_pickup'],
        ARRAY['pending_pickup', 'picked_up'],
        ARRAY['picked_up',      'in_transit'],
        ARRAY['in_transit',     'arrived'],
        ARRAY['arrived',        'delivered'],
        ARRAY['arrived',        'failed'],
        ARRAY['pending',        'cancelled'],
        ARRAY['pending_pickup', 'cancelled']
    ];
    v_transition TEXT[];
    v_allowed BOOLEAN := false;
BEGIN
    -- Récupérer la livraison
    SELECT * INTO v_delivery FROM public.deliveries WHERE id = p_delivery_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Livraison % introuvable.', p_delivery_id;
    END IF;

    -- Vérifier si la transition est autorisée
    FOREACH v_transition SLICE 1 IN ARRAY v_valid_transitions LOOP
        IF v_transition[1] = v_delivery.status AND v_transition[2] = p_new_status THEN
            v_allowed := true;
            EXIT;
        END IF;
    END LOOP;

    IF NOT v_allowed THEN
        RAISE EXCEPTION 'Transition invalide : % → % n''est pas autorisée.', v_delivery.status, p_new_status;
    END IF;

    -- Appliquer le changement et horodater l'étape
    UPDATE public.deliveries
    SET
        status        = p_new_status,
        qr_hmac_hash  = COALESCE(p_qr_hash, qr_hmac_hash),
        pickup_at     = CASE WHEN p_new_status = 'picked_up'  THEN timezone('utc', now()) ELSE pickup_at     END,
        in_transit_at = CASE WHEN p_new_status = 'in_transit' THEN timezone('utc', now()) ELSE in_transit_at END,
        arrived_at    = CASE WHEN p_new_status = 'arrived'    THEN timezone('utc', now()) ELSE arrived_at    END,
        delivered_at  = CASE WHEN p_new_status IN ('delivered', 'failed') THEN timezone('utc', now()) ELSE delivered_at END,
        updated_at    = timezone('utc', now())
    WHERE id = p_delivery_id;

    -- Si la livraison est terminée (livrée ou échouée), libérer le coursier
    IF p_new_status IN ('delivered', 'failed', 'cancelled') THEN
        UPDATE public.couriers
        SET status = 'active'
        WHERE id = v_delivery.courier_id;
    END IF;

    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =========================================================================
-- 6. AJOUT DES COLONNES GPS DANS shops (nécessaires pour le Dispatching)
-- =========================================================================
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS current_latitude  NUMERIC(9, 6);
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS current_longitude NUMERIC(9, 6);


-- =========================================================================
-- 7. TRIGGER : Diffusion temps réel Supabase Realtime sur changement de statut
-- =========================================================================
-- Supabase Realtime écoute automatiquement les tables avec Replication activée.
-- On s'assure que les tables critiques ont bien la publication activée.
ALTER TABLE public.deliveries REPLICA IDENTITY FULL;

-- Commentaire informatif : Pour activer Realtime sur cette table dans Supabase,
-- exécutez dans le Dashboard > Database > Replication > Tables publiées :
-- Activez "deliveries" pour les events INSERT, UPDATE, DELETE.
