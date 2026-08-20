-- SQL Migration: 06_korax_karma_stats.sql
-- Module: Statistiques Korax Score & Karma Solidaire (Commandes, Litiges, Avis, Dons)

-- Ajouter les colonnes de statistiques et de score à la table profiles si elles n'existent pas
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS korax_score INTEGER DEFAULT 500;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS karma_solidaire INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS orders_count INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS disputes_count INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS positive_reviews_count INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_donations_amount NUMERIC DEFAULT 0;
