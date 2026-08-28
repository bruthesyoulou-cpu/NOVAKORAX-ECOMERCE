'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ShieldAlert, 
  ShieldCheck, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  Bot, 
  UserCheck, 
  Filter, 
  ChevronRight, 
  Download, 
  Search,
  Activity,
  Layers,
  Terminal
} from 'lucide-react';
import { playAppSound, triggerHaptic } from '@/lib/hardware/deviceBridge';
import { supabase } from '@/utils/supabaseClient';

interface IncidentItem {
  id: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  component_name: string;
  route_path: string;
  error_message: string;
  stack_trace?: string;
  device_info?: any;
  auto_heal_status: 'PENDING' | 'AUTO_HEALED' | 'ESCALATED_IA_MASTER' | 'ESCALATED_ADMIN' | 'RESOLVED_ADMIN';
  healing_attempts: number;
  created_at: string;
  resolved_at?: string;
  auto_heal_logs?: any[];
}

export default function IncidentsLiveDashboard() {
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [metrics, setMetrics] = useState({
    totalIncidents: 0,
    autoHealedCount: 0,
    escalatedIaCount: 0,
    escalatedAdminCount: 0,
    autoHealRate: '100%',
  });
  const [selectedIncident, setSelectedIncident] = useState<IncidentItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fetchLiveIncidents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/sentinel/report-and-heal');
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.incidents || []);
        if (data.metrics) {
          setMetrics(data.metrics);
        }
      }
    } catch (_) {}
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLiveIncidents();

    // Abonnement événementiel Supabase Realtime sur la table des incidents pour zéro surcharge HTTP
    const channel = supabase
      .channel('sentinel_incidents_live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'telemetry_logs' }, () => {
        fetchLiveIncidents();
      })
      .subscribe();

    // Timer de secours espacé à 60 secondes (remplace le polling agressif de 10s)
    const interval = setInterval(fetchLiveIncidents, 60000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const handleResolveIncident = async (incidentId: string) => {
    triggerHaptic('success');
    playAppSound('click', 0.2);
    try {
      const res = await fetch('/api/sentinel/report-and-heal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentId,
          status: 'RESOLVED_ADMIN',
          resolutionNotes: 'Arbitrage manuel effectué par le Super Administrateur.',
        }),
      });

      if (res.ok) {
        toast.success("Incident résolu et clôturé avec succès.");
        fetchLiveIncidents();
        if (selectedIncident && selectedIncident.id === incidentId) {
          setSelectedIncident({ ...selectedIncident, auto_heal_status: 'RESOLVED_ADMIN' });
        }
      }
    } catch (_) {
      toast.error("Échec de la résolution.");
    }
  };

  const filteredList = incidents.filter((inc) => {
    if (filterStatus !== 'ALL' && inc.auto_heal_status !== filterStatus) return false;
    if (filterSeverity !== 'ALL' && inc.severity !== filterSeverity) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        inc.component_name.toLowerCase().includes(q) ||
        inc.error_message.toLowerCase().includes(q) ||
        inc.route_path.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="w-full space-y-6 text-white animate-fadeIn">
      
      {/* En-tête Sentinel & Métriques en direct */}
      <div className="p-6 rounded-3xl bg-[#091122] border border-[#00E5FF]/30 backdrop-blur-2xl shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(0,229,255,0.4)] shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black uppercase tracking-wider">
                  Sentinelle Core • Console des Incidents & Auto-Healing
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Activity size={12} className="animate-pulse" /> Live Monitoring
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Supervision en temps réel des erreurs locales interceptées par les Error Boundaries et chaîne de réparation.
              </p>
            </div>
          </div>

          <button
            onClick={fetchLiveIncidents}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-2"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Actualiser
          </button>
        </div>

        {/* 4 Indicateurs Clés de Résilience */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Taux d'Auto-Guérison</p>
            <p className="text-xl font-black text-emerald-400 font-mono">{metrics.autoHealRate}</p>
            <p className="text-[10px] text-slate-400">Résolu sans crash utilisateur</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Incidents Traités</p>
            <p className="text-xl font-black text-white font-mono">{metrics.totalIncidents}</p>
            <p className="text-[10px] text-slate-400">Depuis le démarrage du serveur</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Arbitrés par IA Master</p>
            <p className="text-xl font-black text-purple-400 font-mono">{metrics.escalatedIaCount}</p>
            <p className="text-[10px] text-slate-400">Orchestration multi-agents</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Escalade Super Admin</p>
            <p className="text-xl font-black text-rose-400 font-mono">{metrics.escalatedAdminCount}</p>
            <p className="text-[10px] text-slate-400">Action humaine requise</p>
          </div>
        </div>
      </div>

      {/* Barre de Recherche & Filtres */}
      <div className="p-4 rounded-2xl bg-[#091122] border border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 text-slate-400" size={15} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par composant, route ou message d'erreur..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="AUTO_HEALED">Auto-Réparé</option>
            <option value="ESCALATED_IA_MASTER">Escaladé IA Master</option>
            <option value="ESCALATED_ADMIN">Escaladé Admin</option>
            <option value="RESOLVED_ADMIN">Résolu Admin</option>
          </select>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
          >
            <option value="ALL">Toutes sévérités</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
      </div>

      {/* Grille Principale : Liste & Détail de l'Incident */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Colonne Gauche : Liste des Incidents */}
        <div className="lg:col-span-2 space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {filteredList.map((inc) => {
            const isSelected = selectedIncident?.id === inc.id;
            return (
              <div
                key={inc.id}
                onClick={() => setSelectedIncident(inc)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                  isSelected 
                    ? 'bg-[#0E1E3D] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.2)]'
                    : 'bg-black/30 border-white/10 hover:border-white/20 hover:bg-black/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                      inc.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      inc.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    }`}>
                      {inc.severity}
                    </span>
                    <h4 className="text-xs font-bold text-white font-mono">{inc.component_name}</h4>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(inc.created_at).toLocaleTimeString('fr-FR')}
                  </span>
                </div>

                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {inc.error_message}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-mono text-slate-400">
                  <span>Route : {inc.route_path}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${
                    inc.auto_heal_status === 'AUTO_HEALED' ? 'text-emerald-400 bg-emerald-500/10' :
                    inc.auto_heal_status === 'ESCALATED_IA_MASTER' ? 'text-purple-300 bg-purple-500/10' :
                    inc.auto_heal_status === 'RESOLVED_ADMIN' ? 'text-cyan-400 bg-cyan-500/10' :
                    'text-rose-400 bg-rose-500/10'
                  }`}>
                    {inc.auto_heal_status}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredList.length === 0 && (
            <div className="p-12 text-center text-slate-500 text-xs font-mono bg-black/20 rounded-3xl border border-white/5">
              🟢 Aucun incident ne correspond aux critères de filtre.
            </div>
          )}
        </div>

        {/* Colonne Droite : Fiche d'Arbitrage Détaillée */}
        <div className="space-y-4">
          {selectedIncident ? (
            <div className="p-6 rounded-3xl bg-[#091122] border border-[#00E5FF]/40 space-y-5 shadow-2xl sticky top-24">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                  <Terminal size={16} /> Diagnostic Approfondi
                </h4>
                <span className="text-[10px] font-mono text-slate-400">ID: {selectedIncident.id.slice(0, 8)}...</span>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] text-slate-400 font-mono">Composant & Route :</p>
                <p className="text-xs font-bold text-white font-mono bg-black/40 p-2 rounded-xl border border-white/5">
                  {selectedIncident.component_name} ({selectedIncident.route_path})
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-400 font-mono">Message d'Exception :</p>
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono leading-relaxed max-h-32 overflow-y-auto">
                  {selectedIncident.error_message}
                </div>
              </div>

              {selectedIncident.auto_heal_logs && selectedIncident.auto_heal_logs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-400 font-mono">Journal de Résolution :</p>
                  <div className="space-y-1.5">
                    {selectedIncident.auto_heal_logs.map((log: any, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[10px] font-mono text-slate-300 space-y-0.5">
                        <div className="flex items-center justify-between text-cyan-400 font-bold">
                          <span>{log.agent_involved}</span>
                          <span>{log.execution_time_ms}ms</span>
                        </div>
                        <p>{log.action_taken}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bouton d'Arbitrage Manuel */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                {selectedIncident.auto_heal_status !== 'RESOLVED_ADMIN' && (
                  <button
                    onClick={() => handleResolveIncident(selectedIncident.id)}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} /> Arbitrer & Marquer Résolu
                  </button>
                )}
                
                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedIncident, null, 2));
                    const dl = document.createElement('a');
                    dl.setAttribute("href", dataStr);
                    dl.setAttribute("download", `incident_${selectedIncident.id}.json`);
                    dl.click();
                    toast.success("Rapport d'incident exporté en JSON.");
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider border border-white/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download size={14} /> Exporter Rapport JSON
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500 text-xs font-mono bg-black/20 rounded-3xl border border-white/5 flex flex-col items-center justify-center space-y-2">
              <ShieldAlert size={32} className="text-slate-600" />
              <p>Sélectionnez un incident dans la liste pour inspecter la trace et déclencher l'arbitrage.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
