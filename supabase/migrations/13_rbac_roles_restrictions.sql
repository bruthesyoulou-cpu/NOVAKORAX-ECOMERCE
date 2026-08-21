-- SQL Migration: 13_rbac_roles_restrictions.sql
-- Module: Contrôle d'accès RBAC, restrictions du mode Spectateur et tables de médias

-- 1. FONCTION DE VÉRIFICATION DE RÔLE : is_vendor
CREATE OR REPLACE FUNCTION public.is_vendor(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_profile_type TEXT;
BEGIN
    -- Récupérer le type de profil
    SELECT profile_type INTO v_profile_type
    FROM public.profiles
    WHERE id = p_user_id;
    
    -- Retourne vrai si vendeur, ou si l'utilisateur est administrateur
    RETURN (v_profile_type = 'vendeur') OR public.check_is_admin(p_user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. TABLE: media_reels (Publication de vidéos courtes)
CREATE TABLE IF NOT EXISTS public.media_reels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    likes_count INTEGER DEFAULT 0 CHECK (likes_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.media_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_reels FORCE ROW LEVEL SECURITY;

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_media_reels_user_id ON public.media_reels(user_id);
CREATE INDEX IF NOT EXISTS idx_media_reels_product_id ON public.media_reels(product_id);

-- 3. TABLE: live_streams (Sessions de live shopping)
CREATE TABLE IF NOT EXISTS public.live_streams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_streams FORCE ROW LEVEL SECURITY;

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_live_streams_user_id ON public.live_streams(user_id);

-- 4. POLITIQUES RLS SÉCURISÉES

-- Politiques de lecture publique
CREATE POLICY "Allow public read for media_reels" ON public.media_reels
    FOR SELECT USING (true);

CREATE POLICY "Allow public read for live_streams" ON public.live_streams
    FOR SELECT USING (true);

-- Politiques de modification pour les vendeurs certifiés uniquement
CREATE POLICY "Allow vendors to insert media_reels" ON public.media_reels
    FOR INSERT WITH CHECK (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

CREATE POLICY "Allow vendors to update media_reels" ON public.media_reels
    FOR UPDATE USING (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    ) WITH CHECK (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

CREATE POLICY "Allow vendors to delete media_reels" ON public.media_reels
    FOR DELETE USING (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

CREATE POLICY "Allow vendors to insert live_streams" ON public.live_streams
    FOR INSERT WITH CHECK (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

CREATE POLICY "Allow vendors to update live_streams" ON public.live_streams
    FOR UPDATE USING (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    ) WITH CHECK (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

CREATE POLICY "Allow vendors to delete live_streams" ON public.live_streams
    FOR DELETE USING (
        public.is_vendor(auth.uid()) 
        AND auth.uid() = user_id
    );

-- Durcissement sur la table products (restreindre INSERT aux vendeurs ou admins de façon explicite)
DROP POLICY IF EXISTS "Allow vendors to insert products" ON public.products;
CREATE POLICY "Allow vendors to insert products" ON public.products
    FOR INSERT WITH CHECK (
        public.is_vendor(auth.uid())
        AND EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = products.shop_id AND owner_id = auth.uid()
        )
    );

-- 5. TIMESTAMPS AUTOMATIQUES
CREATE TRIGGER set_media_reels_timestamp
    BEFORE UPDATE ON public.media_reels
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

CREATE TRIGGER set_live_streams_timestamp
    BEFORE UPDATE ON public.live_streams
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
