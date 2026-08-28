-- =========================================================================
-- SQL Migration: 41_user_device_preferences_audit.sql
-- Module: Harmonisation & Audit Final de la Table user_device_preferences
-- =========================================================================

BEGIN;

-- 1. HARMONISATION DES COLONNES & ALIASES DANS PUBLIC.USER_DEVICE_PREFERENCES
ALTER TABLE public.user_device_preferences 
ADD COLUMN IF NOT EXISTS accent_color VARCHAR(20) DEFAULT '#0284C7',
ADD COLUMN IF NOT EXISTS system_theme VARCHAR(20) DEFAULT 'dark',
ADD COLUMN IF NOT EXISTS theme_mode VARCHAR(20) DEFAULT 'dark',
ADD COLUMN IF NOT EXISTS system_language VARCHAR(10) DEFAULT 'fr',
ADD COLUMN IF NOT EXISTS language_code VARCHAR(10) DEFAULT 'fr';

-- 2. INDEX DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_user_device_prefs_user_id ON public.user_device_preferences(user_id);

-- 3. POLITIQUES RLS
ALTER TABLE public.user_device_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow users select own device prefs" ON public.user_device_preferences;
CREATE POLICY "Allow users select own device prefs" 
ON public.user_device_preferences FOR SELECT 
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow users upsert own device prefs" ON public.user_device_preferences;
CREATE POLICY "Allow users upsert own device prefs" 
ON public.user_device_preferences FOR INSERT 
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow users update own device prefs" ON public.user_device_preferences;
CREATE POLICY "Allow users update own device prefs" 
ON public.user_device_preferences FOR UPDATE 
USING (auth.uid() = user_id OR public.check_is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.check_is_admin(auth.uid()));

COMMIT;
