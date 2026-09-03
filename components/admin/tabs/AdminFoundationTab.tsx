'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Heart, Globe, Vote, Cuboid, CheckCircle, RefreshCcw, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';

type AdminFoundationTabProps = {
  isDarkMode: boolean;
};

type FoundationKpis = {
  totalFhtCollected: number;
  activeCampaigns: number;
  communityVotes: number;
  launchpadProjects: number;
};

export default function AdminFoundationTab({ isDarkMode }: AdminFoundationTabProps) {
  const [kpis, setKpis] = useState<FoundationKpis>({
    totalFhtCollected: 0,
    activeCampaigns: 0,
    communityVotes: 0,
    launchpadProjects: 0
  });
  
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [launchpad, setLaunchpad] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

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
      const { data: kpiData, error: kpiError } = await supabase.rpc('get_fht_admin_kpis');
      if (!kpiError && kpiData) {
        setKpis({
          totalFhtCollected: kpiData.total_fht_collected || 0,
          activeCampaigns: kpiData.active_campaigns || 0,
          communityVotes: kpiData.community_votes || 0,
          launchpadProjects: kpiData.launchpad_projects || 0
        });
      }

      // 2. Fetch Campagnes Actives
      const { data: campData, error: campError } = await supabase
        .from('fht_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      if (!campError && campData) setCampaigns(campData);

      // 3. Fetch Propositions de Vote
      const { data: propData, error: propError } = await supabase
        .from('fht_governance_proposals')
        .select('*')
        .order('created_at', { ascending: false });
      if (!propError && propData) setProposals(propData);

      // 4. Fetch Launchpad Projects
      const { data: launchData, error: launchError } = await supabase
        .from('fht_launchpad_projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (!launchError && launchData) setLaunchpad(launchData);

    } catch (err) {
      // Ignoré
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // 📡 CDC WebSockets Realtime
    const channel = supabase
      .channel(`admin:fht_updates-${Math.random()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fht_campaigns' }, () => {
        toast.info("❤️ Don FHT reçu ! Télémétrie mise à jour.");
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fht_governance_proposals' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCloseVote = async (proposalId: string, amountFcfa: number) => {
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }

    setActionLoading(true);
    triggerHapticClick();
    
    try {
      const { error } = await supabase.rpc('close_fht_vote_sovereign', {
        p_proposal_id: proposalId,
        p_admin_id: currentUser.id,
        p_allocated_amount_fcfa: amountFcfa
      });

      if (!error) {
        toast.success("🏆 IA Master : Vote clôturé. Fonds solennellement alloués au projet !");
        fetchData();
      } else {
        toast.error("Erreur lors de la clôture du vote.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-500/25 to-pink-500/25 text-rose-400 border border-rose-500/30">
            <Heart size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Panel Fondation FHT</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 uppercase border border-rose-500/30">
                Temps Réel CDC 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Trésorerie solidaire (2%), projets humanitaires et démocratie participative Karma.</p>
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

      {/* 4 KPIs Trésorerie Solidaire */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-rose-400"><Heart size={16} /><span className="text-xs font-bold uppercase">Dons FHT Collectés</span></div>
          <span className="text-xl lg:text-2xl font-black font-mono text-rose-400">{kpis.totalFhtCollected.toLocaleString()} F</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-400"><Globe size={16} /><span className="text-xs font-bold uppercase">Campagnes Actives</span></div>
          <span className="text-2xl font-black font-mono">{kpis.activeCampaigns}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-indigo-400"><Vote size={16} /><span className="text-xs font-bold uppercase">Votes Exprimés</span></div>
          <span className="text-2xl font-black font-mono">{kpis.communityVotes}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[#00E5FF]"><Cuboid size={16} /><span className="text-xs font-bold uppercase">Projets Launchpad 3D</span></div>
          <span className="text-2xl font-black font-mono">{kpis.launchpadProjects}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1 : Campagnes & Launchpad 3D */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-emerald-400"><Globe size={18} /> CAMPAGNES HUMANITAIRES (2%)</h4>
            <div className="space-y-3">
              {campaigns.map(camp => (
                <div key={camp.id} className="p-4 bg-black/40 rounded-2xl border border-white/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-white text-sm">{camp.title}</span>
                    <span className="text-xs text-slate-400">{camp.location}</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-1">
                    <div className="bg-emerald-400 h-full" style={{ width: `${Math.min(100, (camp.raised_amount / camp.goal_amount) * 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{camp.raised_amount.toLocaleString()} FCFA</span>
                    <span>Objectif: {camp.goal_amount.toLocaleString()} FCFA</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-[#00E5FF]"><Cuboid size={18} /> LAUNCHPAD 3D (PROJETS FUTURS)</h4>
            <div className="grid grid-cols-1 gap-4">
              {launchpad.map(project => (
                <div key={project.id} className="p-4 bg-black/40 rounded-2xl border border-white/10 flex items-center gap-4">
                  <div className="w-16 h-16 bg-[#00E5FF]/10 rounded-xl flex items-center justify-center border border-[#00E5FF]/20 text-[#00E5FF]">
                    <Cuboid size={24} />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-bold text-sm text-white">{project.title}</h5>
                    <p className="text-xs text-slate-400 line-clamp-1">{project.description}</p>
                    <button className="mt-2 text-[10px] uppercase font-bold text-[#00E5FF] hover:underline">
                      Prévisualiser Maquette 3D
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Colonne 2 : Démocratie Participative (Votes Karma) */}
        <div className="space-y-4">
          <h4 className="font-bold flex items-center gap-2 text-indigo-400"><Vote size={18} /> GOUVERNANCE & VOTES KARMA</h4>
          <p className="text-xs text-slate-400">Les utilisateurs engagent leurs points Korax Karma pour orienter les fonds FHT.</p>
          
          <div className="space-y-4">
            {proposals.map(prop => (
              <div key={prop.id} className="p-5 bg-gradient-to-br from-indigo-900/20 to-black/60 rounded-2xl border border-indigo-500/20 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-bold text-white text-sm">{prop.title}</h5>
                    <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <Heart size={12} className="text-indigo-400"/> {prop.total_karma_votes} Points Karma engagés
                    </span>
                  </div>
                  {prop.status === 'closed' ? (
                     <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30">
                       VOTE CLÔTURÉ
                     </span>
                  ) : (
                     <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                       VOTE EN COURS
                     </span>
                  )}
                </div>

                {prop.status === 'open' && (
                  <button 
                    onClick={() => handleCloseVote(prop.id, prop.requested_amount_fcfa || 0)}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 rounded-xl text-sm font-bold transition-all border border-indigo-500/30 flex justify-center items-center gap-2"
                  >
                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    🏆 CLÔTURER LE VOTE & ALLOUER LES FONDS
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
