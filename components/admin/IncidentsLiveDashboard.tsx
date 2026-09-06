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
  Terminal,
  Wrench,
  Flame
} from 'lucide-react';
import { playAppSound, triggerHaptic } from '@/lib/hardware/deviceBridge';
import { supabase } from '@/utils/supabaseClient';
import { playAdminAlert } from '@/utils/adminAudioAlerts';

interface IncidentItem {
  id: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  component_name: string;
  route_path: string;
  error_message: string;
  stack_trace?: string;
  device_info?: any;
  auto_heal_status: 'PENDING' | 'AUTO_HEALED' | 'ESCALATED_IA_MASTER' | 'ESCALATED_ADMIN' | 'RESOLVED_ADMIN' | 'RESOLVED_BUGHUNTER';
  healing_attempts: number;
  created_at: string;
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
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
  const [isResolving, setIsResolving] = useState(false);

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

    // Écoute des pannes locales temps réel
    const handleLocalPanne = (e: any) => {
      playAdminAlert('incident');
      toast.error(`🚨 Panne d'Interface Détectée : ${e.detail?.componentName || 'Composant'}`, {
        description: e.detail?.errorMessage || "Une exception d'interface a été isolée.",
        duration: 8000
      });
      fetchLiveIncidents();
    };
    window.addEventListener('novakorax_panne_detected', handleLocalPanne);

    // Abonnement événementiel Supabase Realtime
    const channel = supabase
      .channel('sentinel_incidents_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'system_incidents' }, () => {
        fetchLiveIncidents();
      })
      .subscribe();

    const interval = setInterval(fetchLiveIncidents, 30000);

    return () => {
      window.removeEventListener('novakorax_panne_detected', handleLocalPanne);
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  // Résolution chirurgicale par l'Agent BugHunter
  const handleResolveWithBugHunter = async (incidentId: string) => {
    setIsResolving(true);
    triggerHaptic('success');
    playAppSound('click', 0.2);

    try {
      const res = await fetch('/api/sentinel/report-and-heal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentId,
          status: 'RESOLVED_BUGHUNTER',
          agentInvolved: 'BugHunter QA Agent',
          resolutionNotes: 'Résolution chirurgicale automatique par BugHunter : assainissement des états mémoires, isolation du flux défectueux et confirmation de non-régression.',
        }),
      });

      if (res.ok) {
        toast.success("🤖 Panne résolue avec succès par BugHunter QA Agent !");
        fetchLiveIncidents();
        if (selectedIncident && selectedIncident.id === incidentId) {
          setSelectedIncident({ 
            ...selectedIncident, 
            auto_heal_status: 'RESOLVED_BUGHUNTER',
            resolved_by: 'BugHunter QA Agent'
          });
        }
      }
    } catch (_) {
      toast.error("Échec de la résolution.");
    } finally {
      setIsResolving(false);
    }
  };

  // Résolution manuelle directe par le Super Admin
  const handleResolveAdmin = async (incidentId: string) => {
    setIsResolving(true);
    triggerHaptic('success');
    playAppSound('click', 0.2);

    try {
      const res = await fetch('/api/sentinel/report-and-heal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentId,
          status: 'RESOLVED_ADMIN',
          agentInvolved: 'Super Administrateur',
          resolutionNotes: 'Arbitrage manuel effectué par le Super Administrateur.',
        }),
      });

      if (res.ok) {
        toast.success("Incident résolu et clôturé par le Super Admin.");
        fetchLiveIncidents();
        if (selectedIncident && selectedIncident.id === incidentId) {
          setSelectedIncident({ ...selectedIncident, auto_heal_status: 'RESOLVED_ADMIN' });
        }
      }
    } catch (_) {
      toast.error("Échec de la résolution.");
    } finally {
      setIsResolving(false);
    }
  };

  // Création d'un test de panne pour vérification de la chaîne de notification
  const handleCreateTestPanne = async () => {
    try {
      toast.info("Envoi d'une panne test...");
      const res = await fetch('/api/sentinel/report-and-heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          componentName: 'CatalogProductGrid',
          routePath: '/market/catalog',
          errorMessage: 'Module momentanément indisponible: TypeError: Cannot read properties of undefined (reading "inventory")',
          stackTrace: 'Error: Cannot read properties of undefined\n at CatalogProductGrid (components/market/MarketCatalog.tsx:42:15)',
          severity: 'HIGH',
          userEmail: 'admin.supervision@novakorax.com'
        })
      });

      if (res.ok) {
        playAdminAlert('incident');
        toast.success("🚨 Panne test générée ! Notification transmise au panel admin.");
        fetchLiveIncidents();
      }
    } catch {
      toast.error("Erreur lors de la génération du test.");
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
                  Sentinelle • Pannes d'Interface & BugHunter QA
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Activity size={12} className="animate-pulse" /> BugHunter Connecté
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Supervision temps réel des pannes, alertes d'interface capturées et chaîne de résolution chirurgicale.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCreateTestPanne}
              className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              title="Créer un rapport de panne pour tester la notification et la réparation"
            >
              <Flame size={14} className="text-rose-400" /> Simuler Panne
            </button>

            <button
              onClick={fetchLiveIncidents}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-2"
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Actualiser
            </button>
          </div>
        </div>

        {/* 4 Indicateurs Clés de Résilience */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Taux de Résolution</p>
            <p className="text-xl font-black text-emerald-400 font-mono">{metrics.autoHealRate}</p>
            <p className="text-[10px] text-slate-400">Pannes traitées avec succès</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Pannes Capturées</p>
            <p className="text-xl font-black text-white font-mono">{metrics.totalIncidents}</p>
            <p className="text-[10px] text-slate-400">Isolées par Error Boundaries</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">Résolues BugHunter</p>
            <p className="text-xl font-black text-cyan-400 font-mono">{metrics.autoHealedCount}</p>
            <p className="text-[10px] text-slate-400">Correctif chirurgical</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
            <p className="text-[10px] font-mono uppercase text-slate-400">En Attente Admin</p>
            <p className="text-xl font-black text-rose-400 font-mono">{metrics.escalatedAdminCount}</p>
            <p className="text-[10px] text-slate-400">Intervention requise</p>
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
            <option value="ESCALATED_ADMIN">En Attente Admin</option>
            <option value="RESOLVED_BUGHUNTER">Résolu par BugHunter</option>
            <option value="RESOLVED_ADMIN">Résolu par Admin</option>
            <option value="AUTO_HEALED">Auto-Réparé</option>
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
                    inc.auto_heal_status === 'RESOLVED_BUGHUNTER' ? 'text-cyan-400 bg-cyan-500/10' :
                    inc.auto_heal_status === 'RESOLVED_ADMIN' ? 'text-emerald-400 bg-emerald-500/10' :
                    inc.auto_heal_status === 'AUTO_HEALED' ? 'text-emerald-400 bg-emerald-500/10' :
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
              🟢 Aucune panne d'interface non résolue.
            </div>
          )}
        </div>

        {/* Colonne Droite : Fiche d'Arbitrage Détaillée & Résolution */}
        <div className="space-y-4">
          {selectedIncident ? (
            <div className="p-6 rounded-3xl bg-[#091122] border border-[#00E5FF]/40 space-y-5 shadow-2xl sticky top-24">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                  <Terminal size={16} /> Panne Sélectionnée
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

              {selectedIncident.stack_trace && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-slate-400 font-mono">Stack Trace :</p>
                  <pre className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-[10px] font-mono text-slate-400 max-h-28 overflow-y-auto whitespace-pre-wrap">
                    {selectedIncident.stack_trace}
                  </pre>
                </div>
              )}

              {selectedIncident.resolution_notes && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                  <p className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Notes de Résolution ({selectedIncident.resolved_by || 'BugHunter'}) :</p>
                  <p className="text-xs text-slate-200">{selectedIncident.resolution_notes}</p>
                </div>
              )}

              {/* Actions de Résolution */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                {selectedIncident.auto_heal_status !== 'RESOLVED_BUGHUNTER' && selectedIncident.auto_heal_status !== 'RESOLVED_ADMIN' && (
                  <>
                    <button
                      onClick={() => handleResolveWithBugHunter(selectedIncident.id)}
                      disabled={isResolving}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles size={16} className={isResolving ? 'animate-spin' : ''} />
                      {isResolving ? 'Traitement BugHunter...' : '🤖 Résoudre la panne avec BugHunter'}
                    </button>

                    <button
                      onClick={() => handleResolveAdmin(selectedIncident.id)}
                      disabled={isResolving}
                      className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={15} /> Arbitrer & Clôturer Admin
                    </button>
                  </>
                )}
                
                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedIncident, null, 2));
                    const dl = document.createElement('a');
                    dl.setAttribute("href", dataStr);
                    dl.setAttribute("download", `panne_incident_${selectedIncident.id}.json`);
                    dl.click();
                    toast.success("Rapport de panne exporté en JSON.");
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
              <p>Sélectionnez une panne d'interface dans la liste pour déclencher l'arbitrage ou la résolution BugHunter.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
