-- SQL Migration: 12_multi_login.sql
-- Module: Connexion Multi-Canal (Ajout pin_hash pour validation sécurisée du PIN)

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS pin_hash TEXT;

-- Commentaire pour la documentation
COMMENT ON COLUMN public.profiles.pin_hash IS 'Hash sécurisé du code PIN (4 ou 6 chiffres) pour la connexion des livreurs.';
