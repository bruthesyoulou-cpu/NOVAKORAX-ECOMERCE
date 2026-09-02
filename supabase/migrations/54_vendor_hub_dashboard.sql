-- ==============================================================================
-- SQL Migration: 54_vendor_hub_dashboard.sql
-- Module: MODULE #11 — COCKPIT DU MARCHAND (HUB VENDEUR)
-- ==============================================================================

BEGIN;

-- 1. Sécuriser le Bucket product-images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true) 
ON CONFLICT (id) DO NOTHING;

-- 2. Tables de Gestion des Produits et Stocks
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.vendor_shops(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,
    has_3d_ar BOOLEAN DEFAULT false,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    size VARCHAR(10) NOT NULL, -- S, M, L, XL, XXL
    stock_quantity INTEGER DEFAULT 0
);

-- 3. Table des Commandes
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.vendor_shops(id),
    customer_name VARCHAR(255),
    total_amount NUMERIC(10,2),
    status VARCHAR(50) DEFAULT 'pending', -- pending, ready_for_pickup, delivered
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table des Retraits / Payouts
CREATE TABLE IF NOT EXISTS public.vendor_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.vendor_shops(id),
    amount NUMERIC(10,2) NOT NULL,
    provider VARCHAR(50), -- Wave, Orange Money
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_payouts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Vendor full access products" ON public.products;
CREATE POLICY "Vendor full access products" ON public.products FOR ALL USING (true);

DROP POLICY IF EXISTS "Vendor full access variants" ON public.product_variants;
CREATE POLICY "Vendor full access variants" ON public.product_variants FOR ALL USING (true);

-- 5. RPC : get_vendor_dashboard_stats (Agrégation en 1 requête)
CREATE OR REPLACE FUNCTION public.get_vendor_dashboard_stats(p_shop_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_total_revenue NUMERIC := 0;
    v_pending_orders INTEGER := 0;
    v_active_products INTEGER := 0;
    v_rating NUMERIC := 4.9; -- Fixé pour la démo
BEGIN
    -- Calcul du CA généré
    SELECT COALESCE(SUM(total_amount), 0) INTO v_total_revenue 
    FROM public.orders 
    WHERE shop_id = p_shop_id AND status != 'cancelled';
    
    -- Commandes en attente
    SELECT COUNT(*) INTO v_pending_orders 
    FROM public.orders 
    WHERE shop_id = p_shop_id AND status = 'pending';
    
    -- Articles en ligne
    SELECT COUNT(*) INTO v_active_products 
    FROM public.products 
    WHERE shop_id = p_shop_id;
    
    RETURN jsonb_build_object(
        'total_revenue_fcfa', v_total_revenue,
        'pending_orders', v_pending_orders,
        'active_products', v_active_products,
        'max_quota', 50, 
        'rating', v_rating
    );
END;
$$;

-- 6. Activer Realtime sur les commandes
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

COMMIT;
