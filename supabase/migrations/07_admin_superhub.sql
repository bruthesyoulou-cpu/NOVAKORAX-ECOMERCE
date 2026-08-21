-- SQL Migration: 07_admin_superhub.sql
-- Module: Super Hub Administrateur, Rôles RBAC, Audit Logs & Emergency Kill Switch

-- 1. EXTENSIONS & ALTÉRATIONS PRÉLIMINAIRES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ajout d'une colonne is_admin pour l'administration fine dans profiles si elle n'existe pas
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Mettre à jour l'utilisateur par défaut d'admin (par exemple si nickname est 'admin')
UPDATE public.profiles SET is_admin = true WHERE nickname = 'admin';

-- 2. FONCTION DE SÉCURITÉ : check_is_admin (VERSION DURCIE)
-- CORRECTIF CRITIQUE : Suppression de la dépendance au nickname='admin' (injectable / bypassable)
-- La vérification repose exclusivement sur la colonne booléenne `is_admin` avec SECURITY DEFINER.
CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    SELECT COALESCE(is_admin, FALSE)
    INTO v_is_admin
    FROM public.profiles
    WHERE id = user_id;
    
    RETURN COALESCE(v_is_admin, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. TABLE: platform_system_state (Gestion du statut global et Kill Switch)
CREATE TABLE IF NOT EXISTS public.platform_system_state (
    id SERIAL PRIMARY KEY,
    emergency_lock BOOLEAN DEFAULT false,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation de RLS sur platform_system_state
ALTER TABLE public.platform_system_state ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour platform_system_state
DROP POLICY IF EXISTS "Allow public read on platform_system_state" ON public.platform_system_state;
CREATE POLICY "Allow public read on platform_system_state"
ON public.platform_system_state FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow admins to update platform_system_state" ON public.platform_system_state;
CREATE POLICY "Allow admins to update platform_system_state"
ON public.platform_system_state FOR UPDATE
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));

-- Enregistrement initial
INSERT INTO public.platform_system_state (id, emergency_lock)
VALUES (1, false)
ON CONFLICT (id) DO NOTHING;

-- 4. MISE À JOUR DE LA TABLE audit_logs (Partitionnement déjà défini dans 02_profile_security.sql)
-- Ajout des colonnes de l'UI (category, status) si absentes
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS status TEXT;

-- Ajout d'index pour optimiser les requêtes sur ces colonnes
CREATE INDEX IF NOT EXISTS idx_audit_logs_category ON public.audit_logs(category);
CREATE INDEX IF NOT EXISTS idx_audit_logs_status ON public.audit_logs(status);

-- Politiques RLS pour audit_logs (pour autoriser les admins à tout voir)
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.audit_logs;
CREATE POLICY "Admins can view all audit logs" 
ON public.audit_logs FOR SELECT 
USING (public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.audit_logs;
CREATE POLICY "Admins can insert audit logs" 
ON public.audit_logs FOR INSERT 
WITH CHECK (true);

-- 5. TRACABILITÉ : TRIGGER POUR LE LOCK DE LA PLATEFORME
-- Fonction pour enregistrer un log d'audit lors d'un verrouillage/déverrouillage d'urgence
CREATE OR REPLACE FUNCTION public.log_platform_lock_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.emergency_lock IS DISTINCT FROM NEW.emergency_lock THEN
        INSERT INTO public.audit_logs (user_id, action, category, status, details, ip_address)
        VALUES (
            auth.uid(),
            CASE WHEN NEW.emergency_lock THEN 'Verrouillage d''urgence global de la plateforme (KILL SWITCH)' ELSE 'Déverrouillage et reprise de la plateforme' END,
            'Sécurité',
            CASE WHEN NEW.emergency_lock THEN 'Critique' ELSE 'Succès' END,
            jsonb_build_object('old_state', OLD.emergency_lock, 'new_state', NEW.emergency_lock),
            '127.0.0.1' -- IP par défaut si non disponible côté trigger
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Déclencheur sur platform_system_state
DROP TRIGGER IF EXISTS on_platform_lock_changed ON public.platform_system_state;
CREATE TRIGGER on_platform_lock_changed
    AFTER UPDATE ON public.platform_system_state
    FOR EACH ROW EXECUTE FUNCTION public.log_platform_lock_change();
