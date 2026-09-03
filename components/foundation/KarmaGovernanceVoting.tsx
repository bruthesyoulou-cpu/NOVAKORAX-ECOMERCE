'use client';

import React, { useState } from 'react';
import { Vote, ShieldAlert, CheckCircle, Scale } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export default function KarmaGovernanceVoting({ isDarkMode, proposals }: { isDarkMode: boolean, proposals?: any[] }) {
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async (proposalId: string) => {
    setIsVoting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Veuillez vous connecter pour utiliser votre Korax Karma.");
        return;
      }
      
      const { error } = await supabase.rpc('cast_fht_vote', { 
        p_proposal_id: proposalId, 
        p_user_id: user.id, 
        p_karma_points: 10 
      });

      if (!error) {
        toast.success("Vote enregistré ! Votre Karma solidaire a fait la différence.");
      } else {
        toast.error("Erreur lors de la prise en compte de votre vote.");
      }
    } catch (err) {
      // Fallback
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className={`p-6 rounded-3xl border shadow-2xl space-y-6 ${isDarkMode ? 'bg-[#0E244E]/60 border-purple-500/30' : 'bg-white border-purple-500/30'}`}>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/20 to-[#00E5FF]/20 text-purple-400">
            <Vote size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Vote Communautaire (DAO)</h3>
            <p className="text-xs text-slate-400">Utilisez votre Korax Karma pour orienter les fonds 2%</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold flex items-center gap-1.5 uppercase">
          <Scale size={12} /> Pouvoir Citoyen
        </div>
      </div>

      <div className="space-y-4">
        {/* Exemple de proposition */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 hover:border-purple-500/40 transition-all space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-purple-400 font-mono font-bold uppercase">Prop-042</span>
              <h4 className="text-sm font-black text-white mt-1">Déploiement de 3 Puits à Tambacounda</h4>
            </div>
            <span className="px-2 py-1 rounded-md bg-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase">En cours</span>
          </div>
          
          <p className="text-xs text-slate-400">Allocation proposée : 1 500 000 FCFA depuis le fond de réserve FHT 2%.</p>

          <div className="pt-2 flex items-center justify-between border-t border-white/10 mt-2">
            <div className="flex items-center gap-2">
               <div className="text-xs font-bold text-white"><span className="text-purple-400">850</span> Karma </div>
               <div className="text-[10px] text-slate-500">Pour</div>
            </div>
            <button 
              onClick={() => handleVote('prop_042')}
              disabled={isVoting}
              className="px-4 py-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40 text-xs font-bold hover:bg-purple-500/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle size={14} /> Voter (10 Karma)
            </button>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
        <ShieldAlert size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-amber-200/70">
          Les votes sont scellés cryptographiquement. 1 vote consomme de l'XP Karma mais augmente votre rang d'Ambassadeur Solidaire.
        </p>
      </div>

    </div>
  );
}
