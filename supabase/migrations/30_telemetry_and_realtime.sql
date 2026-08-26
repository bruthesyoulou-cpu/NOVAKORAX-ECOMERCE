-- =========================================================================
-- SQL MIGRATION: 30_telemetry_and_realtime.sql
-- ARCHITECTE BASE DE DONNÉES PRINCIPAL & LEAD DBA (NOVAKORAX)
--
-- MODULE : LOGS DE TÉLÉMÉTRIE (ALERTE SÉCURITÉ, API, PERFORMANCE) & TEMPS RÉEL (REALTIME)
-- =========================================================================

BEGIN;

-- 1. TABLE: telemetry_logs
CREATE TABLE IF NOT EXISTS public.telemetry_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ DEFAULT now() NOT NULL,
    event_type TEXT NOT NULL, -- e.g. 'performance', 'security_alert', 'api_usage'
    source TEXT NOT NULL, -- e.g. 'client', 'server_action', 'middleware'
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    details JSONB DEFAULT '{}'::jsonb NOT NULL,
    ip_address TEXT
);

-- Activation RLS
ALTER TABLE public.telemetry_logs ENABLE ROW LEVEL SECURITY;

-- Index de performance B-Tree pour faciliter les requêtes de diagnostic
CREATE INDEX IF NOT EXISTS idx_telemetry_logs_timestamp ON public.telemetry_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_logs_event_type ON public.telemetry_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_telemetry_logs_severity ON public.telemetry_logs(severity);

-- Politiques RLS pour telemetry_logs
-- Lecture (SELECT) : Réservée exclusivement aux administrateurs
DROP POLICY IF EXISTS "Admins view telemetry logs" ON public.telemetry_logs;
CREATE POLICY "Admins view telemetry logs" ON public.telemetry_logs
    FOR SELECT USING (public.check_is_admin(auth.uid()));

-- Insertion (INSERT) : Autorisée pour tous (client, serveur, middleware anonyme ou authentifié)
DROP POLICY IF EXISTS "Anyone can insert telemetry logs" ON public.telemetry_logs;
CREATE POLICY "Anyone can insert telemetry logs" ON public.telemetry_logs
    FOR INSERT WITH CHECK (true);


-- 2. PUBLICATION TEMPS RÉEL (SUPABASE REALTIME)
-- Intégration idempotente de la table dans la publication existante 'supabase_realtime'
DO $$
BEGIN
    -- Crée la publication supabase_realtime si elle n'existe pas
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;

    -- Ajoute la table uniquement si elle n'est pas déjà membre de la publication
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
          AND schemaname = 'public' 
          AND tablename = 'telemetry_logs'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry_logs;
    END IF;
END $$;

COMMIT;
