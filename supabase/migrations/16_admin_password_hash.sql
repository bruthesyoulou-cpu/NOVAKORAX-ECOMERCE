-- SQL Migration: 16_admin_password_hash.sql
-- Module: Stockage sécurisé du mot de passe maître administrateur sous forme de hash salé

ALTER TABLE public.platform_system_state ADD COLUMN IF NOT EXISTS admin_password_hash TEXT;

-- Commentaire pour documenter la colonne
COMMENT ON COLUMN public.platform_system_state.admin_password_hash IS 'Hash PBKDF2-HMAC-SHA512 salé du mot de passe maître de l’administrateur.';
