'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Rocket, Package, Tag, RefreshCcw, Loader2, GitCommit } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import FeatureFlagsGrid from './FeatureFlagsGrid';

type Deployment = {
  id: string;
  version: string;
  changelog: string;
  release_type: string;
  created_at: string;
};

type ReleaseKpis = {
  activeVersion: string;
  totalDeployments: number;
  activeModulesCount: number;
};

export default function ReleasesManager({ isDarkMode }: { isDarkMode: boolean }) {
  const [kpis, setKpis] = useState<ReleaseKpis>({
    activeVersion: 'v1.0.0-release',
    totalDeployments: 0,
    activeModulesCount: 0
  });
  
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [deployLoading, setDeployLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Deploy Form
  const [newVersion, setNewVersion] = useState('');
  const [changelog, setChangelog] = useState('');
  const [releaseType, setReleaseType] = useState('Production');

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Appel RPC KPIs
      const { data: kpiData, error: kpiError } = await supabase.rpc('get_system_releases_kpis');
      if (!kpiError && kpiData) {
        setKpis({
          activeVersion: kpiData.active_version || 'v1.0.0',
          totalDeployments: kpiData.total_deployments || 0,
          activeModulesCount: kpiData.active_modules_count || 0
        });
      }

      // 2. Fetch Historique Déploiements
      const { data: depData, error: depError } = await supabase
        .from('system_deployments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!depError && depData) {
        setDeployments(depData);
      } else {
        setDeployments([]);
      }
    } catch (err) {
      setDeployments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 📡 CDC WebSockets Realtime
    const channel = supabase
      .channel(`admin:system-updates-${Math.random()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'system_deployments' }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_feature_flags' }, () => {
        fetchData(); // Pour mettre à jour le KPI des modules actifs
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }
    if (!newVersion || !changelog) {
      toast.error("Version et changelog obligatoires.");
      return;
    }

    setDeployLoading(true);
    try {
      const { error } = await supabase.rpc('deploy_new_app_release', {
        p_version: newVersion,
        p_changelog: changelog,
        p_admin_id: currentUser.id
      });

      if (!error) {
        toast.success(`🚀 ONDE DE CHOC : Déploiement ${newVersion} envoyé. PWA rafraîchies côté client !`);
        setNewVersion('');
        setChangelog('');
        fetchData();
      } else {
        toast.error("Échec du déploiement RPC.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setDeployLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-[#00E5FF]/25 text-indigo-400 border border-indigo-500/30">
            <Rocket size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Mises à Jour de l'App</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 uppercase border border-indigo-500/30">
                Zero Downtime CDC 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Déploiements immédiats, purge des caches PWA, et console de Feature Flags.</p>
          </div>
        </div>

        <button 
          onClick={fetchData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm flex items-center gap-2 transition-all"
        >
          <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* 3 KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-400"><Tag size={16} /><span className="text-xs font-bold uppercase">Version Active (Prod)</span></div>
          <span className="text-2xl font-black font-mono text-emerald-400">{kpis.activeVersion}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[#00E5FF]"><Package size={16} /><span className="text-xs font-bold uppercase">Total Déploiements</span></div>
          <span className="text-2xl font-black font-mono">{kpis.totalDeployments}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-indigo-400"><Rocket size={16} /><span className="text-xs font-bold uppercase">Modules Actifs</span></div>
          <span className="text-2xl font-black font-mono">{kpis.activeModulesCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1 : Déploiement & Journal */}
        <div className="space-y-6">
          <h4 className="font-bold flex items-center gap-2 text-emerald-400"><Rocket size={18} /> DÉPLOYER NOUVELLE VERSION</h4>
          
          <form onSubmit={handleDeploy} className="p-4 bg-black/40 rounded-2xl border border-white/10 space-y-4">
             <div className="flex gap-3">
                <input 
                  type="text" 
                  placeholder="Ex: v1.0.1" 
                  value={newVersion}
                  onChange={(e) => setNewVersion(e.target.value)}
                  className="w-1/3 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                />
                <select 
                  value={releaseType}
                  onChange={(e) => setReleaseType(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                >
                  <option className="bg-[#0E244E]">Production</option>
                  <option className="bg-[#0E244E]">Patch</option>
                  <option className="bg-[#0E244E]">Hotfix</option>
                </select>
             </div>
             
             <textarea 
               placeholder="Changelog (ex: - Correction panier - Nouvelle IA)" 
               value={changelog}
               onChange={(e) => setChangelog(e.target.value)}
               className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 resize-none"
             />
             
             <button 
               type="submit" 
               disabled={deployLoading || !newVersion || !changelog}
               className="w-full py-3 bg-emerald-500/20 text-emerald-400 font-bold rounded-xl hover:bg-emerald-500/30 transition-all border border-emerald-500/30 flex justify-center items-center gap-2 disabled:opacity-50"
             >
               {deployLoading ? <Loader2 size={18} className="animate-spin" /> : <Rocket size={18} />}
               LANCER LE DÉPLOIEMENT ZÉRO DOWNTIME
             </button>
          </form>

          <h4 className="font-bold flex items-center gap-2 text-slate-400 mt-8 mb-4"><GitCommit size={18} /> JOURNAL DES DÉPLOIEMENTS</h4>
          <div className="space-y-3">
             {loading ? (
                <div className="text-center p-8 text-slate-400 animate-pulse font-mono">Chargement de l'historique...</div>
             ) : deployments.length === 0 ? (
                <div className="text-center p-8 text-slate-400 border border-white/5 rounded-2xl bg-black/20">Aucun déploiement consigné.</div>
             ) : (
                deployments.map(dep => (
                  <div key={dep.id} className="p-4 bg-black/30 rounded-xl border border-white/10 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-sm font-mono">{dep.version}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        dep.release_type === 'Hotfix' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                        dep.release_type === 'Patch' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                        'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                      }`}>
                        {dep.release_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 whitespace-pre-wrap font-mono bg-black/50 p-2 rounded-lg border border-white/5">
                      {dep.changelog}
                    </p>
                    <div className="text-right text-[10px] text-slate-500 mt-2">
                      {new Date(dep.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
             )}
          </div>
        </div>

        {/* Colonne 2 : Feature Flags */}
        <div>
          <FeatureFlagsGrid isDarkMode={isDarkMode} />
        </div>

      </div>
    </div>
  );
}
