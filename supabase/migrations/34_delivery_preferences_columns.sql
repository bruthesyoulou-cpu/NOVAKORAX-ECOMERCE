-- =========================================================================
-- SQL Migration: 34_delivery_preferences_columns.sql
-- Module: Alignement du schéma des préférences pour le Hub de Livraison
-- Description: Ajoute le support des paramètres dynamiques via JSONB
-- =========================================================================

BEGIN;

-- 1. Ajout de la colonne preferences (JSONB) pour stocker la configuration de l'application GPS, volume, couleur d'accentuation, etc.
ALTER TABLE public.user_device_preferences 
ADD COLUMN IF NOT EXISTS preferences JSONB;

-- 2. Ajout de la colonne de timestamp updated_at pour la traçabilité de synchronisation des préférences
ALTER TABLE public.user_device_preferences 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 3. Assouplir la contrainte NOT NULL sur device_fingerprint pour permettre aux livreurs d'enregistrer leurs préférences de Hub sans fingerprint obligatoire
ALTER TABLE public.user_device_preferences 
ALTER COLUMN device_fingerprint DROP NOT NULL;

COMMIT;
