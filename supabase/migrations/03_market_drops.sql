-- SQL Migration: 03_market_drops.sql
-- Module: Catalogue, Drops Streetwear, Verrouillage Pessimiste Anti-Survente

-- =========================================================================
-- 1. TABLE: shops
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    logo_url TEXT,
    banner_url TEXT,
    contact_email TEXT,
    phone TEXT,
    description TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'pro', 'vip')),
    physical_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for active shops"
ON public.shops FOR SELECT
USING (status = 'active');

CREATE POLICY "Allow owners to update their own shop"
ON public.shops FOR UPDATE
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Allow admins to perform all operations on shops"
ON public.shops FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

-- =========================================================================
-- 2. TABLE: products
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    description TEXT,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    category TEXT,
    image_url TEXT,
    sizes TEXT,
    colors TEXT,
    is_collector BOOLEAN DEFAULT false,
    blockchain_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ajout d'une colonne générée TSVECTOR pour le Full-Text Search (FTS) en Français
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS fts TSVECTOR 
GENERATED ALWAYS AS (to_tsvector('french', name || ' ' || COALESCE(description, ''))) STORED;

-- Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for published products"
ON public.products FOR SELECT
USING (status = 'published');

CREATE POLICY "Allow shop owners to manage products in their shop"
ON public.products FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.shops
        WHERE id = products.shop_id AND owner_id = auth.uid()
    )
);

CREATE POLICY "Allow admins to manage all products"
ON public.products FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

-- Index pour accélérer les jointures et la recherche Full-Text
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_fts_gin ON public.products USING gin(fts);

-- =========================================================================
-- 3. TABLE: drops (Evénements Streetwear Synchrone)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.drops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    banner_url TEXT,
    launch_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'ended', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.drops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for active and scheduled drops"
ON public.drops FOR SELECT
USING (status IN ('active', 'scheduled', 'ended'));

CREATE POLICY "Allow admins to manage drops"
ON public.drops FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

-- =========================================================================
-- 4. TABLE: drop_products (Produits rattachés à un drop spécifique)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.drop_products (
    drop_id UUID REFERENCES public.drops(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    allocated_stock INTEGER NOT NULL CHECK (allocated_stock >= 0),
    reserved_stock INTEGER DEFAULT 0 CHECK (reserved_stock >= 0),
    PRIMARY KEY (drop_id, product_id)
);

-- Row Level Security (RLS)
ALTER TABLE public.drop_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for drop products"
ON public.drop_products FOR SELECT
USING (true);

CREATE POLICY "Allow admins to manage drop products"
ON public.drop_products FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

-- =========================================================================
-- 5. TABLE: stock_reservations (Verrouillage temporaire anti-survente)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.stock_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    status TEXT DEFAULT 'reserved' CHECK (status IN ('reserved', 'completed', 'expired', 'cancelled')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '10 minutes'),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to view their own stock reservations"
ON public.stock_reservations FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own stock reservations"
ON public.stock_reservations FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Index pour optimiser les requêtes de nettoyage/expiration
CREATE INDEX IF NOT EXISTS idx_stock_reservations_status_expiry ON public.stock_reservations(status, expires_at);

-- =========================================================================
-- 6. SQL FUNCTION: reserve_stock_atomic (Verrouillage pessimiste strict)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.reserve_stock_atomic(
    p_product_id UUID,
    p_quantity INTEGER,
    p_user_id UUID
)
RETURNS TABLE (
    success BOOLEAN,
    message TEXT,
    reservation_id UUID
) AS $$
DECLARE
    v_current_stock INTEGER;
    v_reservation_id UUID;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Implémentation réelle
CREATE OR REPLACE FUNCTION public.reserve_stock_atomic(
    p_product_id UUID,
    p_quantity INTEGER,
    p_user_id UUID
)
RETURNS TABLE (
    success BOOLEAN,
    message TEXT,
    reservation_id UUID
) AS $$
DECLARE
    v_current_stock INTEGER;
    v_reservation_id UUID;
BEGIN
    -- 1. Verrouiller la ligne du produit en base de données (Pessimistic Locking)
    SELECT stock INTO v_current_stock
    FROM public.products
    WHERE id = p_product_id
    FOR UPDATE;

    -- Si le produit n'existe pas
    IF NOT FOUND THEN
        RETURN QUERY SELECT false, 'Produit introuvable.'::TEXT, NULL::UUID;
        RETURN;
    END IF;

    -- 2. Vérifier si le stock est suffisant
    IF v_current_stock < p_quantity THEN
        RETURN QUERY SELECT false, 'Stock insuffisant pour satisfaire la demande.'::TEXT, NULL::UUID;
        RETURN;
    END IF;

    -- 3. Décrémenter de manière atomique le stock
    UPDATE public.products
    SET stock = stock - p_quantity
    WHERE id = p_product_id;

    -- 4. Insérer une ligne de réservation temporaire
    INSERT INTO public.stock_reservations (
        product_id,
        user_id,
        quantity,
        status,
        expires_at
    ) VALUES (
        p_product_id,
        p_user_id,
        p_quantity,
        'reserved',
        now() + INTERVAL '10 minutes'
    ) RETURNING id INTO v_reservation_id;

    -- Retourner le résultat positif
    RETURN QUERY SELECT true, 'Réservation de stock effectuée avec succès.'::TEXT, v_reservation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================================================
-- 7. SQL FUNCTION: release_expired_reservations (Libération automatique)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
    r RECORD;
    v_count INTEGER := 0;
BEGIN
    -- Parcourir et verrouiller les réservations expirées
    FOR r IN 
        SELECT id, product_id, quantity 
        FROM public.stock_reservations 
        WHERE status = 'reserved' AND expires_at < now()
        FOR UPDATE
    LOOP
        -- Restaurer le stock sur le produit
        UPDATE public.products
        SET stock = stock + r.quantity
        WHERE id = r.product_id;

        -- Mettre à jour le statut en 'expired'
        UPDATE public.stock_reservations
        SET status = 'expired'
        WHERE id = r.id;

        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================================================
-- 8. TRIGGERS: handle_update_timestamp
-- =========================================================================
CREATE TRIGGER set_shops_timestamp
    BEFORE UPDATE ON public.shops
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_products_timestamp
    BEFORE UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_drops_timestamp
    BEFORE UPDATE ON public.drops
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
