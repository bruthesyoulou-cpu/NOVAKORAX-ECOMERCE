-- SQL Migration: admin_releases_and_media.sql
-- Module: Super Hub Admin (Mises à jour, Événements, Médias & Feature Flags)

-- 1. Table des Versions (App Releases)
CREATE TABLE IF NOT EXISTS public.app_releases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version TEXT NOT NULL,
    build_number INTEGER NOT NULL,
    changelog TEXT,
    status TEXT CHECK (status IN ('draft', 'deploying', 'stable')) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Table des Événements & Drops VIP
CREATE TABLE IF NOT EXISTS public.app_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    event_type TEXT CHECK (event_type IN ('vip_drop', 'live_shopping', 'donation_campaign')) NOT NULL,
    countdown_target TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT CHECK (status IN ('upcoming', 'active', 'ended')) DEFAULT 'upcoming',
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Table des Médias & Assets
CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT CHECK (file_type IN ('image', 'video')) NOT NULL,
    file_size INTEGER,
    resolution TEXT,
    optimized BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Table des Feature Flags
CREATE TABLE IF NOT EXISTS public.feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    key TEXT UNIQUE NOT NULL,
    is_enabled BOOLEAN DEFAULT FALSE,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation de RLS sur toutes les tables
ALTER TABLE public.app_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- Politiques de Lecture Publique (Sécurisées en lecture seule pour tous les utilisateurs connectés)
DROP POLICY IF EXISTS "Allow public read on app_releases" ON public.app_releases;
CREATE POLICY "Allow public read on app_releases" ON public.app_releases FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read on app_events" ON public.app_events;
CREATE POLICY "Allow public read on app_events" ON public.app_events FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read on media_assets" ON public.media_assets;
CREATE POLICY "Allow public read on media_assets" ON public.media_assets FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read on feature_flags" ON public.feature_flags;
CREATE POLICY "Allow public read on feature_flags" ON public.feature_flags FOR SELECT USING (true);

-- Politiques d'Écriture Restreintes aux Administrateurs
DROP POLICY IF EXISTS "Allow admin write on app_releases" ON public.app_releases;
CREATE POLICY "Allow admin write on app_releases" ON public.app_releases FOR ALL 
USING (public.check_is_admin(auth.uid())) 
WITH CHECK (public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow admin write on app_events" ON public.app_events;
CREATE POLICY "Allow admin write on app_events" ON public.app_events FOR ALL 
USING (public.check_is_admin(auth.uid())) 
WITH CHECK (public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow admin write on media_assets" ON public.media_assets;
CREATE POLICY "Allow admin write on media_assets" ON public.media_assets FOR ALL 
USING (public.check_is_admin(auth.uid())) 
WITH CHECK (public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow admin write on feature_flags" ON public.feature_flags;
CREATE POLICY "Allow admin write on feature_flags" ON public.feature_flags FOR ALL 
USING (public.check_is_admin(auth.uid())) 
WITH CHECK (public.check_is_admin(auth.uid()));

-- Insertion de données de Feature Flags initiales
INSERT INTO public.feature_flags (name, key, is_enabled, description) VALUES
('Cabine AR 3D', 'ar_fitting_room', true, 'Permet aux clients d''essayer virtuellement des vêtements en 3D via réalité augmentée.'),
('In-Stream Shopping Reels', 'shopping_reels', true, 'Flux de reels/courtes vidéos avec achat direct de produits en cours de lecture.'),
('Panier Collaboratif Temps Réel', 'collaborative_cart', true, 'Synchronisation instantanée du panier partagé entre amis.'),
('Tirages Anti-Bots (Raffles)', 'anti_bot_raffles', true, 'Obligation de passer par un tirage au sort VRF pour l''achat de pièces ultra-limitées.')
ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;
