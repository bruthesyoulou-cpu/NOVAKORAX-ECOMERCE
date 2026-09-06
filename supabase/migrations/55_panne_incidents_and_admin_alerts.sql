-- =========================================================================
-- SQL Migration: 55_panne_incidents_and_admin_alerts.sql
-- Expert BDD : Table des Pannes Systèmes, Télémétrie d'Incidents & Alertes Admin
-- Intégration officielle BugHunter QA Agent & Sentinelle Novakorax
-- =========================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Table Maître des Incidents Systèmes & Pannes Détectées
CREATE TABLE IF NOT EXISTS public.system_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    component_name VARCHAR(150) NOT NULL,
    route_path VARCHAR(255) NOT NULL DEFAULT '/',
    error_message TEXT NOT NULL,
    stack_trace TEXT,
    device_info JSONB DEFAULT '{}'::jsonb,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_email VARCHAR(255) DEFAULT 'client@novakorax.com',
    auto_heal_status VARCHAR(40) DEFAULT 'PENDING' CHECK (auto_heal_status IN (
        'PENDING', 
        'AUTO_HEALED', 
        'ESCALATED_IA_MASTER', 
        'ESCALATED_ADMIN', 
        'RESOLVED_ADMIN',
        'RESOLVED_BUGHUNTER'
    )),
    healing_attempts INT DEFAULT 0,
    resolved_by VARCHAR(100) DEFAULT NULL,
    resolution_notes TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE NULL
);

-- Colonnes additionnelles pour rétrocompatibilité
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS user_email VARCHAR(255) DEFAULT 'client@novakorax.com';
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS resolved_by VARCHAR(100) DEFAULT NULL;
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS resolution_notes TEXT DEFAULT NULL;

-- 2. Table des Rapports Spécifiques de Pannes d'Interface
CREATE TABLE IF NOT EXISTS public.panne_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.system_incidents(id) ON DELETE CASCADE,
    component_name VARCHAR(150) NOT NULL,
    error_summary TEXT NOT NULL,
    stack_snippet TEXT,
    reported_by VARCHAR(100) DEFAULT 'AppErrorBoundary',
    status VARCHAR(40) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'INVESTIGATING', 'RESOLVED_BUGHUNTER', 'RESOLVED_ADMIN')),
    bug_hunter_analysis TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE NULL
);

-- 3. Table des Journaux d'Auto-Réparation & Actions BugHunter
CREATE TABLE IF NOT EXISTS public.auto_heal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.system_incidents(id) ON DELETE CASCADE,
    agent_involved VARCHAR(100) NOT NULL DEFAULT 'BugHunter QA Agent',
    action_taken TEXT NOT NULL,
    is_successful BOOLEAN NOT NULL DEFAULT TRUE,
    execution_time_ms INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table des Alertes Directes Administrateur (Realtime Push)
CREATE TABLE IF NOT EXISTS public.admin_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type VARCHAR(50) NOT NULL DEFAULT 'incident',
    title VARCHAR(255) NOT NULL,
    body TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    source_id VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexation optimisée
CREATE INDEX IF NOT EXISTS idx_system_incidents_status ON public.system_incidents(auto_heal_status);
CREATE INDEX IF NOT EXISTS idx_system_incidents_severity ON public.system_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_system_incidents_created ON public.system_incidents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_panne_reports_status ON public.panne_reports(status);
CREATE INDEX IF NOT EXISTS idx_admin_alerts_created ON public.admin_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_alerts_unread ON public.admin_alerts(is_read) WHERE is_read = FALSE;

-- Sécurité RLS
ALTER TABLE public.system_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.panne_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auto_heal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_alerts ENABLE ROW LEVEL SECURITY;

-- Politiques RLS permissives & sécurisées
DO $$ BEGIN
    CREATE POLICY "Allow public insert system_incidents" ON public.system_incidents FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow select system_incidents" ON public.system_incidents FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow update system_incidents" ON public.system_incidents FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow public insert panne_reports" ON public.panne_reports FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow select panne_reports" ON public.panne_reports FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow update panne_reports" ON public.panne_reports FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow public insert auto_heal_logs" ON public.auto_heal_logs FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow select auto_heal_logs" ON public.auto_heal_logs FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow public insert admin_alerts" ON public.admin_alerts FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow select admin_alerts" ON public.admin_alerts FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow update admin_alerts" ON public.admin_alerts FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Enable Realtime
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.system_incidents;
EXCEPTION WHEN duplicate_object THEN NULL; WHEN undefined_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_alerts;
EXCEPTION WHEN duplicate_object THEN NULL; WHEN undefined_object THEN NULL; END $$;

COMMIT;
