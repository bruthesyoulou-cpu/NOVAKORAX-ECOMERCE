-- =========================================================================
-- SQL MIGRATION: 29_active_user_sessions.sql
-- ARCHITECTE BASE DE DONNÉES PRINCIPAL & LEAD DBA (NOVAKORAX)
--
-- MODULE : SESSIONS UTILISATEURS ACTIVES & SUIVI DES TENTATIVES DE CONNEXION (ANTI-BRUTE FORCE)
-- =========================================================================

BEGIN;

-- 1. TABLE: active_user_sessions (Gestion des sessions de connexion actives)
CREATE TABLE IF NOT EXISTS public.active_user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token_hash TEXT UNIQUE NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    device_fingerprint TEXT,
    is_revoked BOOLEAN DEFAULT false,
    last_activity_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Activation RLS
ALTER TABLE public.active_user_sessions ENABLE ROW LEVEL SECURITY;

-- Index de performance B-Tree pour active_user_sessions
CREATE INDEX IF NOT EXISTS idx_active_sessions_user_id ON public.active_user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_active_sessions_token ON public.active_user_sessions(session_token_hash);
CREATE INDEX IF NOT EXISTS idx_active_sessions_revoked ON public.active_user_sessions(is_revoked);
CREATE INDEX IF NOT EXISTS idx_active_sessions_expires ON public.active_user_sessions(expires_at);

-- Politiques RLS pour active_user_sessions
-- Lecture : les utilisateurs connectés peuvent voir leurs propres sessions, les administrateurs peuvent toutes les voir
DROP POLICY IF EXISTS "Users view own sessions" ON public.active_user_sessions;
CREATE POLICY "Users view own sessions" ON public.active_user_sessions
    FOR SELECT USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- Insertion : les utilisateurs peuvent créer leurs propres sessions, les administrateurs peuvent tout créer
DROP POLICY IF EXISTS "Users create own sessions" ON public.active_user_sessions;
CREATE POLICY "Users create own sessions" ON public.active_user_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- Mise à jour : les utilisateurs peuvent modifier (par exemple révoquer) leurs propres sessions, les administrateurs ont le contrôle total
DROP POLICY IF EXISTS "Users update own sessions" ON public.active_user_sessions;
CREATE POLICY "Users update own sessions" ON public.active_user_sessions
    FOR UPDATE USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
    WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

-- Suppression : réservée exclusivement aux administrateurs
DROP POLICY IF EXISTS "Admins delete sessions" ON public.active_user_sessions;
CREATE POLICY "Admins delete sessions" ON public.active_user_sessions
    FOR DELETE USING (public.check_is_admin(auth.uid()));


-- 2. TABLE: login_attempts (Suivi des tentatives brute force)
CREATE TABLE IF NOT EXISTS public.login_attempts (
    id BIGSERIAL PRIMARY KEY,
    ip_address TEXT NOT NULL,
    email TEXT NOT NULL,
    attempt_timestamp TIMESTAMPTZ DEFAULT now() NOT NULL,
    was_successful BOOLEAN NOT NULL
);

-- Activation RLS
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

-- Index de performance B-Tree pour login_attempts
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON public.login_attempts(ip_address);
CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON public.login_attempts(email);
CREATE INDEX IF NOT EXISTS idx_login_attempts_time ON public.login_attempts(attempt_timestamp);

-- Politiques RLS pour login_attempts
-- Seuls les administrateurs peuvent voir ou gérer l'ensemble des tentatives de connexion
DROP POLICY IF EXISTS "Admins manage all login attempts" ON public.login_attempts;
CREATE POLICY "Admins manage all login attempts" ON public.login_attempts
    FOR ALL USING (public.check_is_admin(auth.uid()));

-- Permettre aux requêtes systèmes (lors de l'authentification) d'enregistrer les tentatives
DROP POLICY IF EXISTS "System inserts login attempts" ON public.login_attempts;
CREATE POLICY "System inserts login attempts" ON public.login_attempts
    FOR INSERT WITH CHECK (true);


-- 3. TRIGGERS POUR LA GESTION DES TIMESTAMP (UPDATED_AT)
DROP TRIGGER IF EXISTS set_active_user_sessions_timestamp ON public.active_user_sessions;
CREATE TRIGGER set_active_user_sessions_timestamp
    BEFORE UPDATE ON public.active_user_sessions
    FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

COMMIT;
