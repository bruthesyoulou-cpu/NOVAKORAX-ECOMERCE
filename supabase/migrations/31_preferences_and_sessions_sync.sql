-- =========================================================================
-- SQL Migration: 31_preferences_and_sessions_sync.sql
-- Module: Synchronisation des préférences d'accentuation, alertes et sessions uniques
-- =========================================================================

BEGIN;

-- 1. Ajout de colonnes de personnalisation et de préférences d'alertes granulaires
ALTER TABLE public.user_device_preferences 
ADD COLUMN IF NOT EXISTS accent_color VARCHAR(10) DEFAULT '#D4AF37',
ADD COLUMN IF NOT EXISTS pref_vip_drops BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS pref_gps_tracking BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS pref_shared_cart BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS pref_chat_messages BOOLEAN DEFAULT TRUE;

-- 2. Mise à jour ou création de politiques RLS de sécurité strictes pour user_device_preferences
-- RLS : Les utilisateurs ne peuvent lire ou modifier que leurs propres préférences.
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
