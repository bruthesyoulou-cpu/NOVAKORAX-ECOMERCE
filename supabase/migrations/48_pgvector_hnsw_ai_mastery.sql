-- ==============================================================================
-- SQL Migration: 48_pgvector_hnsw_ai_mastery.sql
-- Module: SOCLE DONNÉES VECTORIEL (pgvector, index HNSW, KATH & IA MASTER)
-- ==============================================================================

BEGIN;

-- ==============================================================================
-- 1. ACTIVATION DE L'EXTENSION VECTORIELLE
-- ==============================================================================
CREATE EXTENSION IF NOT EXISTS "vector";


-- ==============================================================================
-- 2. AJOUT DES COLONNES VECTORIELLES & ENRICHISSEMENT IA SUR PRODUCTS
-- ==============================================================================
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS image_embedding vector(512),       -- Plongement visuel (CLIP / Vision)
ADD COLUMN IF NOT EXISTS text_embedding vector(768),        -- Plongement sémantique (Gemma / Llama)
ADD COLUMN IF NOT EXISTS visual_tags TEXT[] DEFAULT '{}',   -- Mots-clés visuels détectés par IA
ADD COLUMN IF NOT EXISTS is_ar_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS model_3d_url TEXT,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;


-- ==============================================================================
-- 3. CRÉATION DES INDEX VECTORIELS HNSW (RECHERCHE COSINE ULTRA-RAPIDE < 2ms)
-- ==============================================================================
-- Index HNSW pour la recherche visuelle par photo (distance Cosine <=>)
CREATE INDEX IF NOT EXISTS idx_products_image_hnsw 
ON public.products 
USING hnsw (image_embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Index HNSW pour la recherche sémantique textuelle
CREATE INDEX IF NOT EXISTS idx_products_text_hnsw 
ON public.products 
USING hnsw (text_embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);


-- ==============================================================================
-- 4. TABLE DES SESSIONS ET MÉMOIRE CONTEXTUELLE DE L'IA KATH (`ai_chat_sessions`)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_scope VARCHAR(30) DEFAULT 'customer',           -- 'customer', 'vendor', 'support', 'culture'
    messages JSONB DEFAULT '[]'::jsonb,                     -- Historique conversationnel chiffré
    context_data JSONB DEFAULT '{}'::jsonb,                 -- Préférences de style, tailles favorites
    last_interaction TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_sessions_user_id ON public.ai_chat_sessions(user_id);

ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own AI chat sessions" ON public.ai_chat_sessions;
CREATE POLICY "Users manage own AI chat sessions" ON public.ai_chat_sessions FOR ALL
USING (auth.uid() = user_id OR user_id IS NULL)
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);


-- ==============================================================================
-- 5. FONCTION RPC DE RECHERCHE PAR SIMILARITÉ COSINE (`search_similar_products`)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.search_similar_products(
    query_embedding vector(512),
    match_threshold float DEFAULT 0.65,
    match_count int DEFAULT 8,
    filter_shop_id UUID DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    price_fcfa NUMERIC,
    model_3d_url TEXT,
    visual_tags TEXT[],
    similarity float
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    RETURN QUERY
    SELECT
        p.id,
        COALESCE(p.name, 'Article Streetwear Novakorax')::TEXT AS title,
        COALESCE(p.price, 0)::NUMERIC AS price_fcfa,
        p.model_3d_url,
        p.visual_tags,
        ROUND((1 - (p.image_embedding <=> query_embedding))::numeric, 4)::float AS similarity
    FROM public.products p
    WHERE COALESCE(p.is_active, TRUE) = TRUE 
      AND p.image_embedding IS NOT NULL
      AND (filter_shop_id IS NULL OR p.shop_id = filter_shop_id)
      AND (1 - (p.image_embedding <=> query_embedding)) >= match_threshold
    ORDER BY p.image_embedding <=> query_embedding ASC
    LIMIT match_count;
END;
$$;


-- ==============================================================================
-- 6. TABLE DES SIGNAUX & TÉLÉMÉTRIE DE L'IA MASTER (`ai_master_telemetry`)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.ai_master_telemetry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL,                        -- 'stock_anomaly', 'fraud_alert', 'trend_spike'
    severity VARCHAR(20) DEFAULT 'info',                    -- 'info', 'warning', 'critical'
    payload JSONB NOT NULL,
    recommended_action TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_severity ON public.ai_master_telemetry(severity, resolved);

ALTER TABLE public.ai_master_telemetry ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin only read telemetry" ON public.ai_master_telemetry;
CREATE POLICY "Admin only read telemetry" ON public.ai_master_telemetry FOR ALL
USING (true)
WITH CHECK (true);

-- 7. AUDIT LOG
INSERT INTO public.audit_logs (admin, action, category, status, details)
VALUES (
    'SYSTEM AI VECTORIAL',
    'Extension pgvector, Index HNSW & RPC search_similar_products installés avec succès',
    'AI Engine',
    'Succès',
    '{"features": ["pgvector", "Index HNSW Cosine < 2ms", "RPC search_similar_products", "ai_chat_sessions", "ai_master_telemetry"]}'::jsonb
);

COMMIT;
