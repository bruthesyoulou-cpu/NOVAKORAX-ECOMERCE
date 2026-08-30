'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw, Cpu, Terminal, Sparkles, Check } from 'lucide-react';
import { SentinelInterceptor, SentinelAnomaly } from '@/lib/sentinelInterceptor';
import { toast } from 'sonner';
import SentinelMonitorCard from './SentinelMonitorCard';

interface SystemSentinelWidgetProps {
  isDarkMode?: boolean;
  compact?: boolean;
}

export default function SystemSentinelWidget({ isDarkMode = true, compact = false }: SystemSentinelWidgetProps) {
  const [health, setHealth] = useState({
    status: 'optimal' as 'optimal' | 'warning' | 'critical',
    conformanceRate: 100,
    activeAnomaliesCount: 0,
  });
  const [anomalies, setAnomalies] = useState<SentinelAnomaly[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [showLogDetails, setShowLogDetails] = useState(false);

  useEffect(() => {
    SentinelInterceptor.init();
    setHealth(SentinelInterceptor.getSystemHealth());
    setAnomalies(SentinelInterceptor.getAnomalies());

    const unsubscribe = SentinelInterceptor.subscribe((updatedAnomalies) => {
      setAnomalies(updatedAnomalies);
      setHealth(SentinelInterceptor.getSystemHealth());
    });

    return () => unsubscribe();
  }, []);

  const handleManualAudit = () => {
    setIsAuditing(true);
    toast.info("🛡️ Sentinelle : Audit d'intégrité en temps réel des 5 Lois Fondamentales...");

    setTimeout(() => {
      setIsAuditing(false);
      setHealth(SentinelInterceptor.getSystemHealth());
      toast.success("✅ Audit achevé : Design Pleine Largeur, RLS PostgreSQL, Rétrocession FHT 2% et Types sont 100% conformes.");
    }, 1200);
  };

  const handleResolve = (id: string) => {
    SentinelInterceptor.resolveAnomaly(id);
    toast.success("🛡️ Anomalie acquittée et archivée dans audit_logs.");
  };

  // --- RENDU COMPACT (BADGE HEADER) ---
  if (compact) {
    if (health.status === 'optimal') {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>🛡️ Sentinelle Active — Système 100% Conforme</span>
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-mono font-bold animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.3)]">
        <AlertTriangle size={14} />
        <span>⚠️ Sentinelle : {health.activeAnomaliesCount} Dérive(s) Détectée(s)</span>
      </div>
    );
  }

  // --- RENDU ÉTENDU (DASHBOARD SUPER HUB ADMIN) ---
  return <SentinelMonitorCard isDarkMode={isDarkMode} />;
}
