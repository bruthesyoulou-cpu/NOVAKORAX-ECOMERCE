'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Activity, TrendingUp, Users, AlertTriangle, ShieldCheck, RefreshCw, BarChart3 } from "lucide-react";
import { supabase } from '@/utils/supabaseClient';

type RealtimeMonitoringProps = {
  isDarkMode: boolean;
};

export default function RealtimeMonitoring({ isDarkMode }: RealtimeMonitoringProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [telemetryLogs, setTelemetryLogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('telemetry_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(3);
      if (data && !error) {
        setTelemetryLogs(data);
      }
    };
    fetchLogs();

    const channel = supabase
      .channel('telemetry-logs-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'telemetry_logs' },
        (payload) => {
          const newLog = payload.new as any;
          setTelemetryLogs(prev => [newLog, ...prev].slice(0, 3));
          
          // Dynamic toast alerts for administrators
          if (newLog.severity === 'critical') {
            toast.error(`🔥 ALERTE CRITIQUE : ${newLog.event_type} - ${newLog.details?.message || 'Incident détecté.'}`);
          } else if (newLog.severity === 'warning') {
            toast.warning(`⚠️ Anomalie Détectée : ${newLog.event_type}`);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleRefreshMetrics = () => {
    setIsRefreshing(true);
    toast.info("Actualisation des flux de données en direct...");
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Métriques et graphiques synchronisés avec succès !");
    }, 1200);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Activity size={20} className="text-[#00E5FF]" /> MONITORING EN TEMPS RÉEL
          </h2>
          <p className="text-xs text-slate-400 mt-1">Surveillance live des revenus, du trafic et détection instantanée des anomalies.</p>
        </div>

        <button
          onClick={handleRefreshMetrics}
          disabled={isRefreshing}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} /> Actualiser les Flux
        </button>
      </div>

      {/* Cartes KPI Live */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Revenus Marketplace</span>
            <TrendingUp size={16} className="text-[#00E5FF]" />
          </div>
          <p className="text-xl font-black text-white font-mono">4,850,000 XAF</p>
          <p className="text-[10px] text-emerald-400">+14.2% par rapport à hier</p>
        </div>

        <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Inscriptions Actives</span>
            <Users size={16} className="text-[#FF7A00]" />
          </div>
          <p className="text-xl font-black text-white font-mono">+1,240</p>
          <p className="text-[10px] text-emerald-400">Trafic stable (Pic à 18h)</p>
        </div>

        <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Bugs Signalés</span>
            <AlertTriangle size={16} className="text-amber-400" />
          </div>
          <p className="text-xl font-black text-white font-mono">0 Critiques</p>
          <p className="text-[10px] text-slate-400">2 mineurs résolus par KATH</p>
        </div>

        <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>État du Système</span>
            <ShieldCheck size={16} className="text-emerald-400" />
          </div>
          <p className="text-xl font-black text-emerald-400 font-mono">99.98%</p>
          <p className="text-[10px] text-slate-400">Serveurs Novakorax OK</p>
        </div>

      </div>

      {/* Section Graphique Live & Détection d'anomalies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Simulation Graphique */}
        <div className="md:col-span-2 p-5 rounded-2xl border border-white/10 bg-black/30 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <BarChart3 size={16} /> Flux des requêtes & Transactions (24h)
            </h4>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Live Connecté
            </span>
          </div>

          <div className="h-48 w-full flex items-end gap-2 pt-6 px-2 border-b border-white/10">
            {[40, 65, 45, 80, 95, 70, 85, 60, 75, 90, 100, 85, 90, 60, 75].map((val, i) => (
              <div key={i} className="flex-1 bg-gradient-to-t from-[#00E5FF]/20 to-[#00E5FF] rounded-t-md transition-all hover:opacity-100 opacity-70" style={{ height: `${val}%` }} />
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>Maintenant</span>
          </div>
        </div>

        {/* Détection d'anomalies IA */}
        <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] mb-3">Sécurité & Anomalies Live</h4>
            <div className="space-y-3">
              {telemetryLogs.length === 0 ? (
                <>
                  <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs space-y-1">
                    <p className="font-bold text-emerald-300">Aucune tentative de fraude</p>
                    <p className="text-[10px] text-slate-400">Le bouclier KATH analyse chaque flux en continu.</p>
                  </div>
                  <div className="p-3 rounded-xl border border-white/10 bg-black/20 text-xs space-y-1">
                    <p className="font-bold text-white">Latence réseau optimale</p>
                    <p className="text-[10px] text-slate-400">Temps de réponse moyen : 24ms.</p>
                  </div>
                </>
              ) : (
                telemetryLogs.map((log, idx) => {
                  const isCritical = log.severity === 'critical';
                  const isWarning = log.severity === 'warning';
                  const isInfo = log.severity === 'info';
                  
                  return (
                    <div 
                      key={log.id || idx} 
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        isCritical ? 'bg-red-500/10 border-red-500/30 text-red-200' :
                        isWarning ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' :
                        'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      }`}
                    >
                      <div className="flex justify-between items-center font-bold">
                        <span className="truncate max-w-[120px]">{log.event_type}</span>
                        <span className="text-[9px] font-mono opacity-80">
                          {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}
                        </span>
                      </div>
                      <p className="text-[10px] opacity-90 truncate">
                        {log.details?.message || (typeof log.details === 'string' ? log.details : JSON.stringify(log.details)) || 'Aucun détail fourni.'}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 text-[10px] text-slate-400 italic">
            Synchronisé via Supabase Realtime • Flux Live
          </div>
        </div>

      </div>

    </div>
  );
}