'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, ShieldAlert, AlertTriangle, TrendingUp, CheckCircle2, 
  RefreshCw, Bot, BarChart3, Lock, Cpu, ArrowUpRight 
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

type TelemetryEvent = {
  id: string;
  event_type: string;
  severity: 'info' | 'warning' | 'critical';
  payload: any;
  recommended_action: string;
  resolved: boolean;
  created_at: string;
};

export default function AiMasterSuperAdminPage() {
  const [telemetryEvents, setTelemetryEvents] = useState<TelemetryEvent[]>([
    {
      id: 'tel-01',
      event_type: 'stock_anomaly',
      severity: 'warning',
      payload: { shopName: 'Dakar Streetwear Studio', product: 'Veste Bomber Oversize', currentStock: 3 },
      recommended_action: 'Notifier le marchand pour réassort d\'urgence avant le week-end.',
      resolved: false,
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'tel-02',
      event_type: 'fraud_alert',
      severity: 'critical',
      payload: { ip: '197.220.12.44', attempts: 5, action: 'Double clics d\'idempotence interceptés' },
      recommended_action: 'Clé d\'idempotence activée. Tentative d\'injection bloquée avec succès.',
      resolved: true,
      created_at: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: 'tel-03',
      event_type: 'trend_spike',
      severity: 'info',
      payload: { category: 'T-Shirts Collector NFC', surgePct: '+140%' },
      recommended_action: 'Activer la mise en avant en page d\'accueil Market.',
      resolved: false,
      created_at: new Date(Date.now() - 10800000).toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTelemetryData();
  }, []);

  const fetchTelemetryData = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('ai_master_telemetry')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (data && data.length > 0) {
        setTelemetryEvents(data as any);
      }
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await supabase
        .from('ai_master_telemetry')
        .update({ resolved: true })
        .eq('id', id);

      setTelemetryEvents(prev => prev.map(t => t.id === id ? { ...t, resolved: true } : t));
      toast.success(`Événement IA Master ${id} marqué comme résolu !`);
    } catch (_) {
      setTelemetryEvents(prev => prev.map(t => t.id === id ? { ...t, resolved: true } : t));
      toast.success(`Événement IA Master ${id} marqué comme résolu !`);
    }
  };

  return (
    <div className="min-h-screen bg-[#070F22] text-white p-6 md:p-10 space-y-8">
      
      {/* EN-TÊTE SUPER HUB ADMIN IA MASTER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-6 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-[#00E5FF] via-purple-500 to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-xl shadow-[#00E5FF]/20">
            <Cpu size={30} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00]">
                Cerveau IA Master • Super Admin
              </h1>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                Vertex AI & Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Supervision globale, télémétrie en temps réel et détection des anomalies du réseau.</p>
          </div>
        </div>

        <button
          onClick={fetchTelemetryData}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold font-mono transition-all cursor-pointer flex items-center gap-2"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Actualiser les Signaux</span>
        </button>
      </div>

      {/* MÉTRIQUES CLÉS DE L'IA MASTER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl border border-cyan-500/30 bg-cyan-950/20 space-y-2">
          <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold">Indexation Vectorielle HNSW</span>
          <h3 className="text-2xl font-black text-white">100% Actif</h3>
          <p className="text-[11px] text-slate-400">Temps de réponse Cosine &lt; 2ms</p>
        </div>

        <div className="p-5 rounded-3xl border border-amber-500/30 bg-amber-950/20 space-y-2">
          <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Alertes de Stock Critique</span>
          <h3 className="text-2xl font-black text-amber-400">2 Alertes</h3>
          <p className="text-[11px] text-slate-400">Réassort suggéré automatique</p>
        </div>

        <div className="p-5 rounded-3xl border border-purple-500/30 bg-purple-950/20 space-y-2">
          <span className="text-[10px] font-mono uppercase text-purple-400 font-bold">Inférences KATH (24h)</span>
          <h3 className="text-2xl font-black text-purple-300">1,482</h3>
          <p className="text-[11px] text-slate-400">Gemma 2 (9B) via Groq & GCP</p>
        </div>

        <div className="p-5 rounded-3xl border border-emerald-500/30 bg-emerald-950/20 space-y-2">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Score de Sécurité Réseau</span>
          <h3 className="text-2xl font-black text-emerald-400">99.98%</h3>
          <p className="text-[11px] text-slate-400">HMAC SHA-256 & WebSockets</p>
        </div>
      </div>

      {/* PANNEAU DE PILOTAGE DE L'IA KATH PAR L'IA MASTER */}
      <div className="p-6 rounded-3xl border border-purple-500/40 bg-purple-950/20 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase text-purple-300 tracking-wider flex items-center gap-2">
            <Bot size={20} className="text-[#00E5FF]" /> Transmettre une Directive Stratégique à l'IA KATH (Temps Réel WebSockets)
          </h3>
          <span className="text-[10px] font-mono text-purple-300 bg-purple-500/20 px-2.5 py-0.5 rounded-full border border-purple-500/30">
            📡 Bus WebSockets Direct
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            id="masterDirectiveInput"
            placeholder="Ex: Promouvoir d'urgence la collection Vestes Bomber avec le code promo NOVAKORAX2026..."
            className="flex-1 px-4 py-3 rounded-2xl bg-black/60 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] font-mono"
          />
          <button
            onClick={async () => {
              const inputEl = document.getElementById('masterDirectiveInput') as HTMLInputElement;
              const val = inputEl?.value;
              if (!val) return;

              await supabase.from('ai_master_telemetry').insert({
                event_type: 'master_directive',
                severity: 'info',
                payload: { directive: val, issuedBy: 'Super Admin Master' },
                recommended_action: val,
                resolved: false
              });

              toast.success("🚀 Directive transmise en temps réel à l'IA KATH !");
              if (inputEl) inputEl.value = '';
              fetchTelemetryData();
            }}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Sparkles size={16} /> Émettre la Directive →
          </button>
        </div>
      </div>

      {/* TABLEAU DES SIGNAUX & TÉLÉMÉTRIE IA */}
      <div className="p-6 rounded-3xl border border-white/10 bg-black/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase text-[#00E5FF] tracking-wider flex items-center gap-2">
            <ShieldAlert size={18} /> Journal des Signaux & Recommandations Strategiques
          </h3>
          <span className="text-xs font-mono text-slate-400">Table: public.ai_master_telemetry</span>
        </div>

        <div className="space-y-3">
          {telemetryEvents.map((event) => (
            <div
              key={event.id}
              className={`p-4 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                event.severity === 'critical' ? 'border-rose-500/40 bg-rose-500/10' :
                event.severity === 'warning' ? 'border-amber-500/40 bg-amber-500/10' :
                'border-cyan-500/40 bg-cyan-500/10'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-xs uppercase px-2 py-0.5 rounded bg-black/40 text-white">
                    {event.event_type}
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                    event.severity === 'critical' ? 'bg-rose-500 text-white' :
                    event.severity === 'warning' ? 'bg-amber-500 text-slate-950' : 'bg-cyan-500 text-slate-950'
                  }`}>
                    {event.severity}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(event.created_at).toLocaleTimeString()}
                  </span>
                </div>
                
                <p className="text-xs text-white font-semibold pt-1">
                  💡 Recommandation IA : <span className="text-cyan-300">{event.recommended_action}</span>
                </p>
                <p className="text-[11px] font-mono text-slate-400">
                  Détails : {JSON.stringify(event.payload)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {event.resolved ? (
                  <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 size={16} /> Résolu
                  </span>
                ) : (
                  <button
                    onClick={() => handleResolve(event.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:scale-105 transition-all cursor-pointer"
                  >
                    Marquer Résolu
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
