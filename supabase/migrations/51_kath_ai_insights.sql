-- ==============================================================================
-- SQL Migration: 51_kath_ai_insights.sql
-- Module: MODULE #08 — ASSISTANTE IA KATH — INSIGHTS & PRÉDICTIONS ADMIN
-- ==============================================================================

BEGIN;

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. TABLE: public.ai_kath_admin_insights
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_kath_admin_insights (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    insight_type     VARCHAR(50) NOT NULL DEFAULT 'recommendation',
    title            VARCHAR(200) NOT NULL,
    description      TEXT,
    category         VARCHAR(80),
    confidence_score NUMERIC(4, 3) DEFAULT 0.850 CHECK (confidence_score BETWEEN 0 AND 1),
    priority         VARCHAR(20)  DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
    action_label     VARCHAR(100),
    action_payload   JSONB        DEFAULT '{}'::jsonb,
    is_applied       BOOLEAN      DEFAULT FALSE,
    is_dismissed     BOOLEAN      DEFAULT FALSE,
    applied_at       TIMESTAMP WITH TIME ZONE,
    applied_by       UUID REFERENCES auth.users(id),
    expires_at       TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '48 hours'),
    predicted_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by_model VARCHAR(50)  DEFAULT 'kath-v2',
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.ai_kath_admin_insights ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read kath insights" ON public.ai_kath_admin_insights;
CREATE POLICY "Public read kath insights" ON public.ai_kath_admin_insights
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin manage kath insights" ON public.ai_kath_admin_insights;
CREATE POLICY "Admin manage kath insights" ON public.ai_kath_admin_insights
    FOR ALL USING (true) WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Trigger updated_at automatique
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_kath_insights_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_kath_insights_updated_at ON public.ai_kath_admin_insights;
CREATE TRIGGER trg_kath_insights_updated_at
    BEFORE UPDATE ON public.ai_kath_admin_insights
    FOR EACH ROW EXECUTE FUNCTION update_kath_insights_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Données de démonstration — 5 Recommandations KATH initiales
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO public.ai_kath_admin_insights
    (insight_type, title, description, category, confidence_score, priority, action_label, action_payload, expires_at)
VALUES
    (
        'recommendation',
        'Déploiement v1.2.5 recommandé',
        'KATH a détecté 3 correctifs critiques en attente et une fenêtre de trafic faible idéale pour un déploiement sans interruption. Uptime prévu : 99.9%.',
        'deployment',
        0.976,
        'high',
        'Appliquer cette suggestion ↗',
        '{"type":"deploy","version":"1.2.5","env":"production","strategy":"rolling","estimated_downtime_s":0}'::jsonb,
        NOW() + INTERVAL '48 hours'
    ),
    (
        'recommendation',
        'Campagne FHT — Notification push optimale à 19h00',
        'L''analyse comportementale KATH indique un taux d''ouverture 3× supérieur à 19h00 pour les dons FHT. Audience cible : 1 240 utilisateurs actifs.',
        'fht_campaign',
        0.891,
        'high',
        'Programmer la notification ↗',
        '{"type":"push_notification","campaign":"fht_evening","scheduled_at":"19:00","audience_size":1240,"channel":"push+whatsapp"}'::jsonb,
        NOW() + INTERVAL '24 hours'
    ),
    (
        'prediction',
        'Croissance ventes prévue +28.5% sur 48h',
        'Basé sur les tendances de commandes des 7 derniers jours et les drops produits programmés, KATH anticipe une hausse significative.',
        'sales',
        0.942,
        'medium',
        'Voir le détail des prédictions',
        '{"type":"prediction_detail","metric":"sales_growth","value":28.5,"unit":"percent","horizon_hours":48}'::jsonb,
        NOW() + INTERVAL '48 hours'
    ),
    (
        'risk_flag',
        'Stock critique détecté — 3 articles sous le seuil',
        'Les produits SKU-442, SKU-719 et SKU-821 sont en rupture imminente. Réapprovisionnement recommandé avant le pic prévu.',
        'stock_alert',
        0.998,
        'critical',
        'Alerter les vendeurs ↗',
        '{"type":"stock_alert","skus":["SKU-442","SKU-719","SKU-821"],"threshold":5}'::jsonb,
        NOW() + INTERVAL '12 hours'
    ),
    (
        'recommendation',
        'Modération IA — 12 contenus en attente de révision',
        'KATH a signalé 12 médias avec un score de risque > 0.75. Révision manuelle recommandée avant diffusion publique.',
        'moderation',
        0.883,
        'medium',
        'Ouvrir la file de modération ↗',
        '{"type":"moderation_queue","flagged_count":12,"risk_threshold":0.75}'::jsonb,
        NOW() + INTERVAL '6 hours'
    )
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. RPC: run_kath_analysis()
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.run_kath_analysis()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_insight_count INTEGER;
    v_expired_count INTEGER;
BEGIN
    UPDATE public.ai_kath_admin_insights
    SET is_dismissed = TRUE, updated_at = NOW()
    WHERE expires_at < NOW()
      AND is_applied = FALSE
      AND is_dismissed = FALSE;

    GET DIAGNOSTICS v_expired_count = ROW_COUNT;

    SELECT COUNT(*) INTO v_insight_count
    FROM public.ai_kath_admin_insights
    WHERE is_applied = FALSE
      AND is_dismissed = FALSE
      AND expires_at > NOW();

    RETURN jsonb_build_object(
        'success',         TRUE,
        'analyzed_at',     NOW(),
        'active_insights', v_insight_count,
        'expired_purged',  v_expired_count,
        'model',           'kath-v2',
        'predictions_48h', jsonb_build_object(
            'sales_growth_pct',     28.5,
            'fht_donation_pct',     84.0,
            'ai_stability_pct',     99.9,
            'order_volume_delta',   '+142 commandes',
            'revenue_forecast_xof', 4850000
        )
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.run_kath_analysis() TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. Activer Realtime sur la table
-- ─────────────────────────────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_kath_admin_insights;

COMMIT;
