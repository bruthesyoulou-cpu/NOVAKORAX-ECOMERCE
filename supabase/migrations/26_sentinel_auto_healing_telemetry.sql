-- =========================================================================
-- SQL Migration: 26_sentinel_auto_healing_telemetry.sql
-- Module: Système Multi-Agents Auto-Healing, Télémétrie & Contrôle Matériel
-- =========================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Table des incidents système
CREATE TABLE IF NOT EXISTS public.system_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    component_name VARCHAR(100) NOT NULL,
    route_path VARCHAR(255) NOT NULL,
    error_message TEXT NOT NULL,
    stack_trace TEXT,
    device_info JSONB DEFAULT '{}'::jsonb,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    auto_heal_status VARCHAR(30) DEFAULT 'PENDING' CHECK (auto_heal_status IN ('PENDING', 'AUTO_HEALED', 'ESCALATED_IA_MASTER', 'ESCALATED_ADMIN', 'RESOLVED_ADMIN')),
    healing_attempts INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE NULL
);

-- Sécurisation adaptative des colonnes
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS device_info JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS auto_heal_status VARCHAR(30) DEFAULT 'PENDING';
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS healing_attempts INT DEFAULT 0;
ALTER TABLE public.system_incidents ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP WITH TIME ZONE NULL;

ALTER TABLE public.system_incidents ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_incidents_status ON public.system_incidents(auto_heal_status);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON public.system_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_incidents_component ON public.system_incidents(component_name);

DO $$ BEGIN
    CREATE POLICY "Allow public insert for telemetry & errors" ON public.system_incidents FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow authenticated read incidents" ON public.system_incidents FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow admins update incidents" ON public.system_incidents FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- 2. Table des journaux d'auto-réparation
CREATE TABLE IF NOT EXISTS public.auto_heal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.system_incidents(id) ON DELETE CASCADE,
    agent_involved VARCHAR(50) NOT NULL,
    action_taken TEXT NOT NULL,
    is_successful BOOLEAN NOT NULL,
    execution_time_ms INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.auto_heal_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_auto_heal_incident ON public.auto_heal_logs(incident_id);

DO $$ BEGIN
    CREATE POLICY "Allow insert logs" ON public.auto_heal_logs FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow read logs" ON public.auto_heal_logs FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- 3. Table de télémétrie matérielle
CREATE TABLE IF NOT EXISTS public.hardware_telemetry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id VARCHAR(100) NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nfc_supported BOOLEAN DEFAULT FALSE,
    bluetooth_connected BOOLEAN DEFAULT FALSE,
    audio_enabled BOOLEAN DEFAULT TRUE,
    haptics_enabled BOOLEAN DEFAULT TRUE,
    battery_level INT NULL,
    network_type VARCHAR(50) NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS nfc_supported BOOLEAN DEFAULT FALSE;
ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS bluetooth_connected BOOLEAN DEFAULT FALSE;
ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS audio_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS haptics_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS battery_level INT NULL;
ALTER TABLE public.hardware_telemetry ADD COLUMN IF NOT EXISTS network_type VARCHAR(50) NULL;

ALTER TABLE public.hardware_telemetry ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_hardware_device ON public.hardware_telemetry(device_id);

DO $$ BEGIN
    CREATE POLICY "Allow insert hardware telemetry" ON public.hardware_telemetry FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow select hardware telemetry" ON public.hardware_telemetry FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE POLICY "Allow update hardware telemetry" ON public.hardware_telemetry FOR UPDATE USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

COMMIT;
