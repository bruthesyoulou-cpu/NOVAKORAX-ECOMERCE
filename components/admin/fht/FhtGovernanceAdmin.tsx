'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Scale, CheckCircle2, XCircle, Users, Gavel } from 'lucide-react';

interface FhtProposal {
  id: string;
  title: string;
  description: string;
  end_date: string;
  total_karma_yes: number;
  total_karma_no: number;
  status: 'open' | 'closed';
}

export default function FhtGovernanceAdmin() {
  const [proposals, setProposals] = useState<FhtProposal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', end_date: '' });

  useEffect(() => {
    fetchProposals();

    const channel = supabase
      .channel('public:fht_governance_proposals')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fht_governance_proposals' }, () => {
        fetchProposals();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProposals = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_governance_proposals')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setProposals(data as FhtProposal[]);
      }
    } catch (err) {}
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.end_date) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('fht_governance_proposals').insert({
        ...formData,
        total_karma_yes: 0,
        total_karma_no: 0,
        status: 'open'
      });
      if (!error) {
        toast.success("Proposition communautaire ouverte au vote !");
        setFormData({ title: '', description: '', end_date: '' });
      }
    } catch (err) {} finally {
      setIsSubmitting(false);
    }
  };

  // Simule l'appel RPC du point de vue d'un admin qui testerait avec son Karma
  const testVote = async (proposalId: string, isYes: boolean) => {
    toast.info("Validation cryptographique du vote...");
    try {
      const { error } = await supabase.rpc('cast_fht_vote', {
        p_proposal_id: proposalId,
        p_user_id: 'admin-test-id',
        p_karma_points: 100, // Simulation de poids
        p_vote_yes: isYes
      });
      
      if (!error) {
        toast.success("Vote pris en compte via la fonction RPC sécurisée.");
      } else {
        toast.error("La RPC a rejeté le vote (déjà voté ou table non initialisée).");
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 bg-black/40 p-4 rounded-2xl border border-white/10 text-amber-400">
        <div className="p-3 bg-amber-500/20 rounded-xl">
          <Scale size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Gouvernance Communautaire FHT</h3>
          <p className="text-xs text-slate-400">Votes décentralisés pondérés par le Korax Karma.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-black/40 border border-white/10 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <Gavel size={16} className="text-amber-500" /> Ouvrir une Proposition
          </h4>
          <form onSubmit={handleCreateProposal} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Sujet de la proposition</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-amber-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Description</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-amber-500 h-24 resize-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Date de fin</label>
              <input type="datetime-local" value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-amber-500 color-scheme-dark" required />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50">
              {isSubmitting ? 'Publication...' : 'Publier au Vote'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {proposals.map(prop => {
            const totalKarma = prop.total_karma_yes + prop.total_karma_no;
            const yesPercent = totalKarma > 0 ? (prop.total_karma_yes / totalKarma) * 100 : 50;
            const noPercent = totalKarma > 0 ? (prop.total_karma_no / totalKarma) * 100 : 50;
            
            return (
              <div key={prop.id} className="p-5 bg-black/40 border border-white/10 rounded-2xl relative">
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-black text-base text-white">{prop.title}</h5>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                    prop.status === 'open' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {prop.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mb-4">{prop.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-[10px] font-black uppercase">
                    <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 size={12}/> POUR ({prop.total_karma_yes} KP)</span>
                    <span className="text-rose-400 flex items-center gap-1">CONTRE ({prop.total_karma_no} KP) <XCircle size={12}/></span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden flex bg-white/5">
                    <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${yesPercent}%` }}></div>
                    <div className="h-full bg-rose-500 transition-all duration-1000" style={{ width: `${noPercent}%` }}></div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-white/10">
                  <button onClick={() => testVote(prop.id, true)} className="flex-1 py-2 bg-white/5 hover:bg-emerald-500/20 hover:text-emerald-400 text-slate-400 border border-white/5 rounded-lg text-[10px] font-black uppercase transition-colors">Test Vote POUR</button>
                  <button onClick={() => testVote(prop.id, false)} className="flex-1 py-2 bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 border border-white/5 rounded-lg text-[10px] font-black uppercase transition-colors">Test Vote CONTRE</button>
                </div>
              </div>
            );
          })}
          {proposals.length === 0 && (
             <div className="p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
             Aucune proposition de gouvernance active.
           </div>
          )}
        </div>
      </div>
    </div>
  );
}
