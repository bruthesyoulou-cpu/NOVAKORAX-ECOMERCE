-- SQL Migration: 04_vendor_delivery.sql
-- Module: Hub Vendeur & Logistique Novakorax Delivery

-- 1. ADAPTATION DE LA TABLE shops (déjà créée dans la migration 03)
-- Permettre les abonnements 'basic', 'pro', 'premium' en plus de 'free', 'vip'
ALTER TABLE public.shops DROP CONSTRAINT IF EXISTS shops_subscription_plan_check;
ALTER TABLE public.shops ADD CONSTRAINT shops_subscription_plan_check 
    CHECK (subscription_plan IN ('free', 'pro', 'vip', 'basic', 'premium'));

-- S'assurer que le propriétaire de la boutique peut insérer sa propre boutique
CREATE OR REPLACE FUNCTION public.check_shop_insert_policy()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. TABLE: shop_subscribers (Abonnés aux boutiques pour campagnes de diffusion)
CREATE TABLE IF NOT EXISTS public.shop_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_shop_subscriber UNIQUE (shop_id, profile_id)
);

-- RLS pour shop_subscribers
ALTER TABLE public.shop_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select for shop subscribers"
ON public.shop_subscribers FOR SELECT
USING (true);

CREATE POLICY "Allow users to subscribe to shops"
ON public.shop_subscribers FOR INSERT
WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Allow users to unsubscribe from shops"
ON public.shop_subscribers FOR DELETE
USING (auth.uid() = profile_id OR EXISTS (
    SELECT 1 FROM public.shops 
    WHERE id = shop_subscribers.shop_id AND owner_id = auth.uid()
));

-- Index pour shop_subscribers
CREATE INDEX IF NOT EXISTS idx_shop_subscribers_shop_id ON public.shop_subscribers(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_subscribers_profile_id ON public.shop_subscribers(profile_id);

-- 3. TABLE: couriers (Livreurs partenaires de la plateforme)
CREATE TABLE IF NOT EXISTS public.couriers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    rating NUMERIC(3, 2) DEFAULT 5.00 CHECK (rating >= 0 AND rating <= 5),
    total_deliveries INTEGER DEFAULT 0 CHECK (total_deliveries >= 0),
    badge TEXT DEFAULT 'Standard' CHECK (badge IN ('Standard', 'Fiable 🌟', 'Elite 👑')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'busy', 'offline')),
    current_latitude NUMERIC(9, 6),
    current_longitude NUMERIC(9, 6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS pour couriers
ALTER TABLE public.couriers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read access for couriers"
ON public.couriers FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow couriers to manage their own profile"
ON public.couriers FOR ALL
USING (auth.uid() = profile_id)
WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Allow admins to manage all couriers"
ON public.couriers FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

-- Index pour couriers
CREATE INDEX IF NOT EXISTS idx_couriers_profile_id ON public.couriers(profile_id);
CREATE INDEX IF NOT EXISTS idx_couriers_status ON public.couriers(status);

-- 4. TABLE: deliveries (Livraisons des commandes e-commerce)
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL,
    courier_id UUID REFERENCES public.couriers(id) ON DELETE SET NULL,
    order_number TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_transit', 'delivered', 'cancelled')),
    ai_optimized_route TEXT,
    foundation_micro_donation BOOLEAN DEFAULT false,
    donation_amount NUMERIC(12, 2) DEFAULT 0 CHECK (donation_amount >= 0),
    blockchain_hash TEXT,
    signature_url TEXT,
    photo_url TEXT,
    client_absent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS pour deliveries
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to read their related deliveries"
ON public.deliveries FOR SELECT
USING (
    -- Propriétaire de la boutique
    EXISTS (
        SELECT 1 FROM public.shops 
        WHERE id = deliveries.shop_id AND owner_id = auth.uid()
    )
    OR
    -- Le livreur assigné
    EXISTS (
        SELECT 1 FROM public.couriers 
        WHERE id = deliveries.courier_id AND profile_id = auth.uid()
    )
    OR
    -- Admins
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND nickname = 'admin'
    )
);

CREATE POLICY "Allow shop owners to create deliveries"
ON public.deliveries FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.shops 
        WHERE id = shop_id AND owner_id = auth.uid()
    )
);

CREATE POLICY "Allow shop owners and assigned couriers to update deliveries"
ON public.deliveries FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.shops 
        WHERE id = deliveries.shop_id AND owner_id = auth.uid()
    )
    OR
    EXISTS (
        SELECT 1 FROM public.couriers 
        WHERE id = deliveries.courier_id AND profile_id = auth.uid()
    )
);

-- Index pour deliveries
CREATE INDEX IF NOT EXISTS idx_deliveries_shop_id ON public.deliveries(shop_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_courier_id ON public.deliveries(courier_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON public.deliveries(status);

-- 5. DECLENCHEURS POUR MISE A JOUR DES TIMESTAMPS
-- trigger set_shop_subscribers_timestamp
CREATE OR REPLACE FUNCTION public.handle_update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_couriers_timestamp
    BEFORE UPDATE ON public.couriers
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_deliveries_timestamp
    BEFORE UPDATE ON public.deliveries
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
