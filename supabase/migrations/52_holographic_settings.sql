-- ==============================================================================
-- SQL Migration: 52_holographic_settings.sql
-- Module: MODULE #09 — MODE HOLOGRAPHIQUE & ADAPTIVE MOOD
-- ==============================================================================

BEGIN;

DROP TABLE IF EXISTS public.holographic_settings CASCADE;

CREATE TABLE public.holographic_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    global_holographic_enabled BOOLEAN DEFAULT true,
    iridescent_contours_enabled BOOLEAN DEFAULT true,
    gyro_tilt_enabled BOOLEAN DEFAULT true,
    mood_preset VARCHAR(50) DEFAULT 'auto_adaptive',
    intensity_percent INTEGER DEFAULT 80,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.holographic_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read holographic settings" ON public.holographic_settings;
CREATE POLICY "Public read holographic settings" ON public.holographic_settings
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin manage holographic settings" ON public.holographic_settings;
CREATE POLICY "Admin manage holographic settings" ON public.holographic_settings
    FOR ALL USING (true) WITH CHECK (true);

INSERT INTO public.holographic_settings (id) VALUES ('default') ON CONFLICT DO NOTHING;

ALTER PUBLICATION supabase_realtime ADD TABLE public.holographic_settings;

COMMIT;
