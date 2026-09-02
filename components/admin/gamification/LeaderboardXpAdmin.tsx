'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Trophy, Crown, PlusCircle } from 'lucide-react';

export default function LeaderboardXpAdmin() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [tiers, setTiers] = useState<any[]>([]);
  
  // Admin form state
  const [userId, setUserId] = useState('');
  const [xpAmount, setXpAmount] = useState('');
  const [karmaAmount, setKarmaAmount] = useState('');
  const [isGranting, setIsGranting] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
    fetchTiers();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, karma_score, xp_points')
        .order('karma_score', { ascending: false })
        .limit(10);
      
      if (!error && data) {
        setProfiles(data);
      }
    } catch (err) {}
  };

  const fetchTiers = async () => {
    try {
      const { data, error } = await supabase
        .from('gamification_tiers')
        .select('*')
        .order('min_xp', { ascending: true });
        
      if (!error && data) {
        setTiers(data);
      }
    } catch (err) {}
  };

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || (!xpAmount && !karmaAmount)) return;
    
    setIsGranting(true);
    toast.info("Ajustement des niveaux en cours via RPC sécurisée...");
    try {
      const { error } = await supabase.rpc('award_user_xp', {
        p_user_id: userId,
        p_xp: Number(xpAmount) || 0,
        p_karma: Number(karmaAmount) || 0,
        p_source: 'admin_manual_grant'
      });
      
      if (!error) {
        toast.success("XP/Karma crédité(s) avec succès !");
        setUserId('');
        setXpAmount('');
        setKarmaAmount('');
        fetchLeaderboard();
      } else {
        toast.error(`Erreur d'attribution RPC: ${error.message}`);
      }
    } catch (err) {} finally {
      setIsGranting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Classement Leaderboard */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">🏆 Top Contributeurs Globaux (Top 10)</h4>
        <div className="grid gap-3">
          {profiles.map((p, idx) => (
            <div key={p.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center font-mono ${
                  idx === 0 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                  idx === 1 ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
                  idx === 2 ? 'bg-orange-700/20 text-orange-600 border border-orange-700/30' :
                  'bg-white/5 text-slate-500 border border-white/10'
                }`}>
                  #{idx + 1}
                </span>
                <div>
                  <h5 className="text-sm font-bold text-white">{p.full_name || 'Anonyme'}</h5>
                  <span className="text-[10px] text-slate-500 font-mono">ID: {p.id.substring(0,8)}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div>
                  <div className="text-xs font-black text-emerald-400 font-mono">{p.karma_score || 0} Karma</div>
                  <div className="text-[10px] text-[#FF7A00] font-mono font-bold">{p.xp_points || 0} XP</div>
                </div>
              </div>
            </div>
          ))}
          {profiles.length === 0 && (
             <div className="p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
             Aucun profil classé.
           </div>
          )}
        </div>
      </div>

      {/* Paliers XP Actifs */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Paliers de Gamification (Tiers)</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {tiers.map(t => (
            <div key={t.id} className="p-4 rounded-xl bg-black/40 border border-white/10 text-center space-y-1">
              <Crown size={20} className="mx-auto text-amber-500 mb-2" />
              <div className="font-black text-white uppercase text-xs">{t.tier_name}</div>
              <div className="text-[10px] text-amber-400 font-mono">Dès {t.min_xp} XP</div>
              {t.discount_pct && (
                <div className="text-[9px] text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg mt-2 inline-block">
                  -{t.discount_pct}% Boutique
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Formulaire Admin : Attribuer de l'XP */}
      <form onSubmit={handleGrant} className="p-6 rounded-2xl bg-black/30 border border-[#FF7A00]/30 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
          <PlusCircle size={16} /> Attribution Manuelle (RPC award_user_xp)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input 
            type="text"
            placeholder="ID Utilisateur (UUID)..."
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00] font-mono"
            required
          />
          <input 
            type="number"
            placeholder="XP à ajouter..."
            value={xpAmount}
            onChange={(e) => setXpAmount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00] font-mono"
          />
          <input 
            type="number"
            placeholder="Karma à ajouter..."
            value={karmaAmount}
            onChange={(e) => setKarmaAmount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#FF7A00] font-mono"
          />
        </div>

        <button 
          type="submit"
          disabled={isGranting}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer shadow-md flex items-center gap-2"
        >
          {isGranting ? 'Traitement RPC...' : 'Créditer le profil'}
        </button>
      </form>

    </div>
  );
}
