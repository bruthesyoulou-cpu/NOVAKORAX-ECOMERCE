-- =========================================================================
-- SQL Migration: 42_admin_control_center_icons_and_layout.sql
-- Module: Admin Control Center 3D Glassmorphism Icons & Layout Configuration
-- =========================================================================

BEGIN;

-- Table de configuration du Super Hub Admin Control Center
CREATE TABLE IF NOT EXISTS public.admin_control_center_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key TEXT UNIQUE NOT NULL,
    setting_value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertion des paramètres de disposition et d'icônes 3D Glassmorphism
INSERT INTO public.admin_control_center_settings (setting_key, setting_value)
VALUES (
    'hub_layout_config',
    '{
        "theme": "glassmorphism_3d",
        "scroll_behavior": "unblocked_natural",
        "header_logo": "novakorax_neo_raven",
        "grid_responsive": true,
        "active_modules_count": 24,
        "accent_glow": "dynamic_var_accent"
    }'::jsonb
)
ON CONFLICT (setting_key) DO UPDATE SET 
    setting_value = EXCLUDED.setting_value,
    updated_at = NOW();

-- Activer RLS sur la table de configuration
ALTER TABLE public.admin_control_center_settings ENABLE ROW LEVEL SECURITY;

-- Politique : Lecture publique authentifiée pour les administrateurs
DROP POLICY IF EXISTS "Admin read control center settings" ON public.admin_control_center_settings;
CREATE POLICY "Admin read control center settings" ON public.admin_control_center_settings
    FOR SELECT USING (auth.role() = 'authenticated');

-- Politique : Écriture réservée aux Super Admin
DROP POLICY IF EXISTS "Super Admin write control center settings" ON public.admin_control_center_settings;
CREATE POLICY "Super Admin write control center settings" ON public.admin_control_center_settings
    FOR ALL USING (public.check_is_admin(auth.uid()));

COMMIT;
