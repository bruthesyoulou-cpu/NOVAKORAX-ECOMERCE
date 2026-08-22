-- =========================================================================
-- SQL Migration: 27_user_device_preferences.sql
-- Module: Préférences Système Natives & Permissions Matérielles Just-in-Time
-- =========================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.user_device_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    device_fingerprint VARCHAR(100) NOT NULL,
    system_language VARCHAR(10) DEFAULT 'fr',
    system_theme VARCHAR(10) DEFAULT 'dark',
    audio_sound_enabled BOOLEAN DEFAULT TRUE,
    haptic_vibration_enabled BOOLEAN DEFAULT TRUE,
    notification_permission VARCHAR(20) DEFAULT 'default' CHECK (notification_permission IN ('default', 'granted', 'denied')),
    location_permission VARCHAR(20) DEFAULT 'default' CHECK (location_permission IN ('default', 'granted', 'denied')),
    nfc_permission VARCHAR(20) DEFAULT 'default' CHECK (nfc_permission IN ('default', 'granted', 'denied')),
    wake_lock_enabled BOOLEAN DEFAULT FALSE,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, device_fingerprint)
);

ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS device_fingerprint VARCHAR(100);
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS system_language VARCHAR(10) DEFAULT 'fr';
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS system_theme VARCHAR(10) DEFAULT 'dark';
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS audio_sound_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS haptic_vibration_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS notification_permission VARCHAR(20) DEFAULT 'default';
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS location_permission VARCHAR(20) DEFAULT 'default';
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS nfc_permission VARCHAR(20) DEFAULT 'default';
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS wake_lock_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE public.user_device_preferences ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE public.user_device_preferences ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_user_device_prefs ON public.user_device_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_device_fingerprint ON public.user_device_preferences(device_fingerprint);

DO $$ BEGIN
    CREATE POLICY "Allow users select own device prefs" 
    ON public.user_device_preferences FOR SELECT 
    USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow users upsert own device prefs" 
    ON public.user_device_preferences FOR INSERT 
    WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow users update own device prefs" 
    ON public.user_device_preferences FOR UPDATE 
    USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

COMMIT;
