-- SQL Migration: 05_ai_master_orchestrator.sql
-- Module: Gouvernance des agents IA, Règles de routage dynamique et API Vault

-- 1. CREATION DE LA TABLE ai_agents
CREATE TABLE IF NOT EXISTS public.ai_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code_name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    role_description TEXT,
    system_prompt TEXT,
    avatar_url TEXT,
    model_provider VARCHAR(50) NOT NULL DEFAULT 'google_gemini',
    model_name VARCHAR(100) NOT NULL DEFAULT 'gemini-1.5-flash',
    is_active BOOLEAN DEFAULT true,
    temperature NUMERIC DEFAULT 0.7 CHECK (temperature >= 0.0 AND temperature <= 1.0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour ai_agents
DROP POLICY IF EXISTS "Allow public read on ai_agents" ON public.ai_agents;
CREATE POLICY "Allow public read on ai_agents"
ON public.ai_agents FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow admins to write on ai_agents" ON public.ai_agents;
CREATE POLICY "Allow admins to write on ai_agents"
ON public.ai_agents FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));


-- 2. CREATION DE LA TABLE ai_routing_domains
CREATE TABLE IF NOT EXISTS public.ai_routing_domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID NOT NULL REFERENCES public.ai_agents(id) ON DELETE CASCADE,
    keywords TEXT[] NOT NULL,
    intent_slug VARCHAR(100) UNIQUE NOT NULL
);

-- Activation RLS
ALTER TABLE public.ai_routing_domains ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour ai_routing_domains
DROP POLICY IF EXISTS "Allow public read on ai_routing_domains" ON public.ai_routing_domains;
CREATE POLICY "Allow public read on ai_routing_domains"
ON public.ai_routing_domains FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Allow admins to write on ai_routing_domains" ON public.ai_routing_domains;
CREATE POLICY "Allow admins to write on ai_routing_domains"
ON public.ai_routing_domains FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));


-- 3. CREATION DE LA TABLE ai_api_vault
CREATE TABLE IF NOT EXISTS public.ai_api_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) UNIQUE NOT NULL CHECK (provider IN ('google', 'openai', 'anthropic', 'aws')),
    encrypted_api_key TEXT NOT NULL,
    is_valid BOOLEAN DEFAULT true,
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Activation RLS
ALTER TABLE public.ai_api_vault ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour ai_api_vault (Accessibles uniquement par les admins)
DROP POLICY IF EXISTS "Allow admins to manage api vault" ON public.ai_api_vault;
CREATE POLICY "Allow admins to manage api vault"
ON public.ai_api_vault FOR ALL
USING (public.check_is_admin(auth.uid()))
WITH CHECK (public.check_is_admin(auth.uid()));


-- 4. INSERTION DES AGENTS ET MOTS-CLES DE BASE (SEEDING)

-- A. Les 6 agents principaux
INSERT INTO public.ai_agents (code_name, display_name, role_description, system_prompt, avatar_url, model_provider, model_name, is_active, temperature)
VALUES 
(
  'master_router', 
  'IA Master Novakorax', 
  'Orchestrateur global et dispatcher de requêtes. Gère les redirections (handoff) et la sécurité.', 
  'Tu es l''IA Master de la plateforme Novakorax. Ton rôle est d''orienter l''utilisateur, de superviser l''application et d''orchestrer les sous-agents en cas de handoff.', 
  '/avatars/ai-master.png', 
  'google_gemini', 
  'gemini-1.5-pro', 
  true, 
  0.5
),
(
  'kath_sales', 
  'IA KATH', 
  'Spécialiste de la vente de streetwear de luxe et recommandations personnalisées.', 
  'Tu es l''IA KATH, conseillère en image de luxe et spécialiste de la vente de mode streetwear sur Novakorax. Propose des looks stylés avec enthousiasme.', 
  '/avatars/ai-kath.png', 
  'google_gemini', 
  'gemini-1.5-flash', 
  true, 
  0.7
),
(
  'vision_market', 
  'IA Vision & AR', 
  'Analyse des morphologies et simulation d''essais virtuels 3D AR.', 
  'Tu es l''IA Vision & AR de Novakorax. Tu guides l''utilisateur dans la calibration de sa caméra et la modélisation 3D de vêtements en réalité augmentée.', 
  '/avatars/ai-vision.png', 
  'openai', 
  'gpt-4o-mini', 
  true, 
  0.4
),
(
  'delivery_tracker', 
  'IA Logistique & Livraisons', 
  'Suivi des coursiers en temps réel, calculs d''itinéraires et litiges de transport.', 
  'Tu es l''IA Logistique & Livraisons. Tu as accès aux coordonnées GPS en temps réel et aux signatures des bordereaux. Aide l''utilisateur à localiser ses colis.', 
  '/avatars/ai-delivery.png', 
  'google_gemini', 
  'gemini-1.5-flash', 
  true, 
  0.3
),
(
  'fht_solidarity', 
  'IA Dons & Impact FHT', 
  'Supervision des micro-dons du panier et rapports d''impact humanitaire de la fondation Heaven Terrence.', 
  'Tu es l''IA Dons & Impact FHT. Tu certifies la traçabilité blockchain des dons et expliques les actions humanitaires financées par le panier solidaire.', 
  '/avatars/ai-fht.png', 
  'anthropic', 
  'claude-3-5-sonnet', 
  true, 
  0.8
),
(
  'support_faq', 
  'IA Support & FAQ', 
  'Gestion des litiges, remboursements, incidents de paiement et service client général.', 
  'Tu es l''IA Support & FAQ de Novakorax. Résous les tickets d''assistance technique avec calme, rigueur et professionnalisme.', 
  '/avatars/ai-support.png', 
  'google_gemini', 
  'gemini-1.5-flash', 
  true, 
  0.5
)
ON CONFLICT (code_name) DO UPDATE SET 
  display_name = EXCLUDED.display_name,
  role_description = EXCLUDED.role_description,
  system_prompt = EXCLUDED.system_prompt;

-- B. Les règles d'aiguillage initiales
INSERT INTO public.ai_routing_domains (agent_id, keywords, intent_slug)
VALUES 
(
  (SELECT id FROM public.ai_agents WHERE code_name = 'kath_sales'), 
  ARRAY['vetement', 'habiller', 'acheter', 'look', 'style', 'mode', 'collection', 'streetwear', 'prix', 'boutique', 't-shirt', 'sneakers'], 
  'ask_fashion_advice'
),
(
  (SELECT id FROM public.ai_agents WHERE code_name = 'vision_market'), 
  ARRAY['camera', 'calibrer', 'ar', 'vr', 'camera active', 'morphologie', '3d', 'essayage', 'essai virtuel'], 
  'virtual_fitting'
),
(
  (SELECT id FROM public.ai_agents WHERE code_name = 'delivery_tracker'), 
  ARRAY['livraison', 'colis', 'coursier', 'livreur', 'gps', 'suivi', 'itineraire', 'commande expediee'], 
  'track_order'
),
(
  (SELECT id FROM public.ai_agents WHERE code_name = 'fht_solidarity'), 
  ARRAY['don', 'association', 'solidarite', 'fht', 'humanitaire', 'blockchain', 'fondation', 'heaven terrence'], 
  'fht_donation_info'
),
(
  (SELECT id FROM public.ai_agents WHERE code_name = 'support_faq'), 
  ARRAY['remboursement', 'rembourser', 'bug', 'panne', 'erreur', 'ticket', 'assistance', 'bloque', 'litige', 'paiement echoue'], 
  'ask_support'
)
ON CONFLICT (intent_slug) DO UPDATE SET 
  keywords = EXCLUDED.keywords;
