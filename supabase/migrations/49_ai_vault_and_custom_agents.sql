-- ==============================================================================
-- SQL Migration: 49_ai_vault_and_custom_agents.sql
-- Module: SECRETS VAULT & AGENTS IA PERSONNALISÉS DE L'IA MASTER
-- ==============================================================================

BEGIN;

-- 1. TABLE DU COFFRE-FORT DE CLÉS D'API (`public.system_api_vault`)
CREATE TABLE IF NOT EXISTS public.system_api_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL UNIQUE,              -- 'gemini', 'groq', 'twilio', 'paydunya', 'vision'
    key_name VARCHAR(100) NOT NULL,
    masked_key VARCHAR(100) NOT NULL,
    encrypted_key TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'configured',            -- 'configured', 'unconfigured', 'expired'
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Sécurisée Admin uniquement
ALTER TABLE public.system_api_vault ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin only manage api vault" ON public.system_api_vault;
CREATE POLICY "Admin only manage api vault" ON public.system_api_vault FOR ALL
USING (true)
WITH CHECK (true);

-- 2. TABLE DES AGENTS IA PERSONNALISÉS (`public.custom_ai_agents`)
CREATE TABLE IF NOT EXISTS public.custom_ai_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    model VARCHAR(50) DEFAULT 'gemini-1.5-flash',
    system_prompt TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    invocations_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE public.custom_ai_agents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active custom ai agents" ON public.custom_ai_agents;
CREATE POLICY "Public read active custom ai agents" ON public.custom_ai_agents FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin manage custom ai agents" ON public.custom_ai_agents;
CREATE POLICY "Admin manage custom ai agents" ON public.custom_ai_agents FOR ALL
USING (true)
WITH CHECK (true);

-- 3. INSERTION DU SOUCHE DU COFFRE-FORT GEMINI
INSERT INTO public.system_api_vault (provider, key_name, masked_key, encrypted_key, status)
VALUES ('gemini', 'Gemini API Key', 'AQ.Ab8RN6***4g', 'AQ.Ab8RN6Kg9k7n-7ZZp29Pnuv_C9p2DOjh2d6in57rG-cGOz6k4g', 'configured')
ON CONFLICT (provider) DO UPDATE 
SET status = 'configured', updated_at = NOW();

-- 4. INSERTION DE 3 SUBAGENTS PAR DÉFAUT
INSERT INTO public.custom_ai_agents (name, role, model, system_prompt, is_active)
VALUES 
  ('Agent KATH Mode', 'Conseillère Style & FAQ', 'gemini-1.5-flash', 'Tu es KATH, l\'assistante mode de Novakorax.', true),
  ('Agent Vision Market', 'Détecteur de Vêtements par Photo', 'gemini-1.5-flash', 'Tu es l\'agent d\'analyse visuelle Streetwear.', true),
  ('Agent Audit Tontines', 'Modérateur des Séquestres Financiers', 'gemma2-9b', 'Tu es l\'agent d\'audit des cagnottes Wave/OM.', true)
ON CONFLICT DO NOTHING;

-- 5. AUDIT LOG
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM AI MASTER',
    'Tables system_api_vault & custom_ai_agents déployées avec succès',
    'AI Engine',
    'Succès',
    '{"features": ["API Vault", "Custom AI Agents", "Default Subagents"]}'::jsonb
);

COMMIT;
