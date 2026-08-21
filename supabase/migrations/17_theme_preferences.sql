-- SQL Migration: 17_theme_preferences.sql
-- Module: Enregistrement persistant des préférences de thème clair/sombre de l'utilisateur

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS theme_preferences TEXT DEFAULT 'dark' CHECK (theme_preferences IN ('light', 'dark'));

-- Commentaire pour documenter la colonne
COMMENT ON COLUMN public.profiles.theme_preferences IS 'Préférence de thème de l’utilisateur (light ou dark).';
