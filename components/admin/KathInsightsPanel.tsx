'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Brain, Sparkles, TrendingUp, Bell, Rocket, AlertTriangle, CheckCircle2, Clock, RefreshCw, ShieldCheck, Target, Zap, BarChart3, X } from 'lucide-react';

export interface KathInsightItem {
  id: string;
  insight_type: 'recommendation' | 'prediction' | 'risk_flag' | 'stock_alert' | 'notification_trigger';
  title: string;
  description: string | null;
  category: string | null;
  confidence_score: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  action_label: string | null;
  action_payload: Record<string, unknown>;
  is_applied: boolean;
  is_dismissed: boolean;
  applied_at: string | null;
  expires_at: string;
  predicted_at: string;
  created_by_model: string;
  created_at: string;
}

export interface KathPredictionsData {
  sales_growth_pct:     number;
  fht_donation_pct:     number;
  ai_stability_pct:     number;
  order_volume_delta:   string;
  revenue_forecast_xof: number;
}

interface NotificationModalState {
  isOpen: boolean;
  payload: Record<string, unknown> | null;
  insightId: string | null;
}

function getPriorityConfig(priority: KathInsightItem['priority']) {
  switch (priority) {
    case 'critical': return { color: '#EF4444', bg: 'rgba(239,68,68,0.12)', label: '🔴 Critique' };
    case 'high':     return { color: '#FF7900', bg: 'rgba(255,121,0,0.12)', label: '🟠 Élevé' };
    case 'medium':   return { color: '#00F0FF', bg: 'rgba(0,240,255,0.12)', label: '🔵 Moyen' };
    default:         return { color: '#64748B', bg: 'rgba(100,116,139,0.12)', label: '⚪ Faible' };
  }
}

function getCategoryIcon(category: string | null) {
  switch (category) {
    case 'deployment':   return <Rocket size={18} />;
    case 'fht_campaign': return <Bell size={18} />;
    case 'sales':        return <TrendingUp size={18} />;
    case 'stock_alert':  return <AlertTriangle size={18} />;
    case 'moderation':   return <ShieldCheck size={18} />;
    default:             return <Brain size={18} />;
  }
}

function formatConfidence(score: number): string {
  return `${Math.round(score * 100)}%`;
}

function formatTimeLeft(expiresAt: string): string {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff < 0) return 'Expiré';
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (h > 0) return `${h}h ${m}m restantes`;
  return `${m} min restantes`;
}

export default function KathInsightsPanel() {
  const [insights, setInsights] = useState<KathInsightItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isScanActive, setIsScanActive] = useState<boolean>(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<KathPredictionsData>({
    sales_growth_pct:     28.5,
    fht_donation_pct:     84.0,
    ai_stability_pct:     99.9,
    order_volume_delta:   '+142 commandes',
    revenue_forecast_xof: 4_850_000
  });
  const [notifModal, setNotifModal] = useState<NotificationModalState>({
    isOpen: false,
    payload: null,
    insightId: null
  });

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ai_kath_admin_insights')
        .select('*')
        .eq('is_applied', false)
        .eq('is_dismissed', false)
        .gt('expires_at', new Date().toISOString())
        .order('priority', { ascending: false })
        .order('confidence_score', { ascending: false });

      if (!error && data) {
        setInsights(data as KathInsightItem[]);
      }
    } catch (err: unknown) {
      console.warn('[KATH] fetchInsights:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
    const channel = supabase
      .channel('nkx:kath_insights')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_kath_admin_insights' }, () => { fetchInsights(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchInsights]);

  const handleApply = async (insight: KathInsightItem) => {
    setApplyingId(insight.id);
    try {
      if (insight.action_payload?.type === 'deploy') {
        const { error: deployErr } = await supabase
          .from('system_deployments')
          .insert({
            version: String(insight.action_payload.version ?? 'unknown'),
            environment: String(insight.action_payload.env ?? 'production'),
            status: 'in_progress',
            triggered_by: 'kath-ai',
            deployment_notes: `Déployé automatiquement via suggestion KATH — ${insight.title}`,
            deployed_at: new Date().toISOString()
          });
        if (deployErr) console.warn('[KATH] deploy insert:', deployErr.message);
      }

      if (insight.action_payload?.type === 'push_notification') {
        setNotifModal({ isOpen: true, payload: insight.action_payload, insightId: insight.id });
        setApplyingId(null);
        return;
      }

      const { error: updateErr } = await supabase
        .from('ai_kath_admin_insights')
        .update({ is_applied: true, applied_at: new Date().toISOString() })
        .eq('id', insight.id);

      if (!updateErr) {
        const { error: auditErr } = await supabase
          .from('audit_logs')
          .insert({
            action: 'kath_suggestion_applied',
            target_table: 'ai_kath_admin_insights',
            target_id: insight.id,
            details: `Suggestion KATH appliquée : ${insight.title}`,
            performed_by: 'admin',
            performed_at: new Date().toISOString()
          });
        if (auditErr) console.warn('[KATH] audit_logs insert:', auditErr.message);

        toast.success(`🚀 Suggestion KATH appliquée : ${insight.title.split(' — ')[0]}`);
        setInsights(prev => prev.filter(i => i.id !== insight.id));
      }
    } catch (err: unknown) {
      console.warn('[KATH] handleApply error:', err);
    } finally {
      setApplyingId(null);
    }
  };

  const handleConfirmNotification = async () => {
    if (!notifModal.insightId) return;
    try {
      const { error: updateErr } = await supabase
        .from('ai_kath_admin_insights')
        .update({ is_applied: true, applied_at: new Date().toISOString() })
        .eq('id', notifModal.insightId);

      if (!updateErr) {
        const { error: auditErr } = await supabase
          .from('audit_logs')
          .insert({
            action: 'kath_notification_scheduled',
            target_table: 'ai_kath_admin_insights',
            target_id: notifModal.insightId,
            details: `Notification FHT programmée pour 19h00 — ${notifModal.payload?.audience_size ?? 0} destinataires`,
            performed_by: 'admin',
            performed_at: new Date().toISOString()
          });
        if (auditErr) console.warn('[KATH] audit notif:', auditErr.message);

        toast.success('🔔 Notification FHT programmée pour 19h00 !', {
          description: `${notifModal.payload?.audience_size ?? 0} utilisateurs ciblés via Push + WhatsApp.`
        });
        setInsights(prev => prev.filter(i => i.id !== notifModal.insightId));
      }
    } catch (err: unknown) {
      console.warn('[KATH] handleConfirmNotification:', err);
    } finally {
      setNotifModal({ isOpen: false, payload: null, insightId: null });
    }
  };

  const handleRerunAnalysis = async () => {
    setIsAnalyzing(true);
    setIsScanActive(true);
    try {
      const res = await fetch('/api/admin/kath-insights', { method: 'POST' });
      if (res.ok) {
        const result = await res.json();
        if (result.predictions_48h) {
          setPredictions(result.predictions_48h as KathPredictionsData);
        }
        await fetchInsights();
        toast.success('🧠 Analyse KATH terminée : Prédictions 48h synchronisées.');
      }
    } catch (err: unknown) {
      console.warn('[KATH] rerun error:', err);
      toast.error('Erreur lors du relancement de l\'analyse KATH.');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setIsScanActive(false), 1500);
    }
  };

  return (
    <div className="space-y-8 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: 'rgba(157,0,255,0.15)', borderColor: 'rgba(157,0,255,0.35)' }}>
            <Brain size={26} style={{ color: '#9D00FF' }} />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-wider text-white">KATH — Module Admin</h2>
            <p className="text-xs text-slate-400 font-mono">Assistante IA Prédictive • Recommandations Proactives</p>
            <div className="mt-2 flex items-center">
              <span className="px-3 py-1 rounded-full text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ((o)) Base de Données Synchronisée
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRerunAnalysis}
          disabled={isAnalyzing}
          className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, rgba(157,0,255,0.25), rgba(0,240,255,0.15))', border: '1px solid rgba(157,0,255,0.5)', color: '#9D00FF', boxShadow: '0 0 20px rgba(157,0,255,0.2)' }}
        >
          <RefreshCw size={15} className={isAnalyzing ? 'animate-spin' : ''} />
          {isAnalyzing ? 'Analyse en cours...' : '✨ Relancer l\'analyse KATH'}
        </button>
      </div>

      {isScanActive && (
        <div className="overflow-hidden rounded-xl" style={{ background: 'rgba(157,0,255,0.08)', border: '1px solid rgba(157,0,255,0.2)' }}>
          <div className="h-1.5 rounded-xl animate-pulse" style={{ background: 'linear-gradient(90deg, #9D00FF, #00F0FF, #FF7900, #9D00FF)', backgroundSize: '200% 100%', animation: 'scan-sweep 1.5s linear infinite' }} />
          <p className="text-[10px] font-mono text-slate-400 px-3 py-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping inline-block" />
            KATH analyse les données de vente, les comportements utilisateurs et les flux système...
          </p>
        </div>
      )}

      <section className="space-y-4">
        <h3 className="text-xs md:text-sm font-black uppercase tracking-wider flex items-center gap-2" style={{ color: '#9D00FF' }}>
          <Sparkles size={16} /> Recommandations Proactives & Stratégiques
        </h3>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }} />)}
          </div>
        ) : insights.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <CheckCircle2 size={36} style={{ color: '#10B981' }} />
            <p className="text-sm font-bold text-slate-300">Toutes les recommandations ont été traitées</p>
          </div>
        ) : (
          <div className="space-y-3">
            {insights.map(insight => {
              const pCfg = getPriorityConfig(insight.priority);
              const isApplying = applyingId === insight.id;

              return (
                <div key={insight.id} className="p-4 sm:p-5 rounded-2xl border transition-all duration-300" style={{ background: pCfg.bg, borderColor: `${pCfg.color}33`, borderLeft: `3px solid ${pCfg.color}` }}>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="p-2 rounded-xl shrink-0" style={{ backgroundColor: `${pCfg.color}20`, color: pCfg.color }}>
                        {getCategoryIcon(insight.category)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="text-xs sm:text-sm font-black text-white leading-tight">{insight.title}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: `${pCfg.color}20`, color: pCfg.color }}>{pCfg.label}</span>
                        </div>
                        {insight.description && <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{insight.description}</p>}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Target size={10} /> Confiance : <b style={{ color: pCfg.color }}>{formatConfidence(insight.confidence_score)}</b></span>
                          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Clock size={10} /> {formatTimeLeft(insight.expires_at)}</span>
                        </div>
                      </div>
                    </div>
                    {insight.action_label && (
                      <button type="button" onClick={() => handleApply(insight)} disabled={isApplying} className="shrink-0 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wide transition-all cursor-pointer hover:scale-[1.03] disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${pCfg.color}30, ${pCfg.color}15)`, border: `1px solid ${pCfg.color}60`, color: pCfg.color, boxShadow: `0 0 15px ${pCfg.color}20` }}>
                        {isApplying ? <RefreshCw size={12} className="animate-spin" /> : <Zap size={12} />}
                        {isApplying ? 'Application...' : insight.action_label}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-xs md:text-sm font-black uppercase tracking-wider flex items-center gap-2" style={{ color: '#00F0FF' }}>
          <BarChart3 size={16} /> Prédictions KATH — Prochaines 48H
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <PredictionGauge label="Croissance Ventes Prévue" value={predictions.sales_growth_pct} display={`+${predictions.sales_growth_pct}%`} accentColor="#10B981" icon={<TrendingUp size={20} />} description="Hausse anticipée sur 48h" />
          <PredictionGauge label="Objectif Dons FHT" value={predictions.fht_donation_pct} display={`${predictions.fht_donation_pct}% Atteint`} accentColor="#FF7900" icon={<Target size={20} />} description={`Revenus estimés : ${(predictions.revenue_forecast_xof / 1000).toFixed(0)}K XOF`} />
          <PredictionGauge label="Indice de Stabilité IA" value={predictions.ai_stability_pct} display={`${predictions.ai_stability_pct}%`} accentColor="#9D00FF" icon={<Brain size={20} />} description="Disponibilité moteur KATH" />
        </div>
      </section>

      {notifModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-5 relative" style={{ background: '#0A1F44', borderColor: 'rgba(255,121,0,0.4)' }}>
            <button type="button" onClick={() => setNotifModal({ isOpen: false, payload: null, insightId: null })} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"><X size={20} /></button>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl" style={{ background: 'rgba(255,121,0,0.15)', color: '#FF7900' }}><Bell size={24} /></div>
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-white">Programmer la Notification</h3>
                <p className="text-xs text-slate-400">Campagne FHT — Planification automatique KATH</p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => setNotifModal({ isOpen: false, payload: null, insightId: null })} className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-400 cursor-pointer hover:border-white/30 hover:text-white transition-all" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>Annuler</button>
              <button type="button" onClick={handleConfirmNotification} className="flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all hover:scale-[1.02] flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #FF7900, #FF9500)', color: '#000', boxShadow: '0 0 20px rgba(255,121,0,0.4)' }}><Bell size={14} /> Confirmer — 19h00</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PredictionGauge({ label, value, display, accentColor, icon, description }: { label: string; value: number; display: string; accentColor: string; icon: React.ReactNode; description: string; }) {
  const clampedVal = Math.min(100, Math.max(0, value));
  return (
    <div className="p-4 sm:p-5 rounded-2xl border space-y-3 transition-all hover:scale-[1.01]" style={{ background: `${accentColor}10`, borderColor: `${accentColor}30` }}>
      <div className="flex items-center justify-between"><span style={{ color: accentColor }}>{icon}</span><span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${accentColor}20`, color: accentColor }}>48H</span></div>
      <div>
        <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">{label}</p>
        <p className="text-xl sm:text-2xl font-black mt-0.5" style={{ color: accentColor }}>{display}</p>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${clampedVal}%`, background: `linear-gradient(90deg, ${accentColor}80, ${accentColor})` }} />
      </div>
      <p className="text-[10px] text-slate-500">{description}</p>
    </div>
  );
}
