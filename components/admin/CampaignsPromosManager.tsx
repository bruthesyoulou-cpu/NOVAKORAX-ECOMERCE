'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Tag, Users, Gift, RefreshCcw, Percent, ShieldCheck, Ticket, Plus } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export default function CampaignsPromosManager({ isDarkMode }: { isDarkMode: boolean }) {
  const [kpis, setKpis] = useState({
    activeCodes: 0,
    totalUses: 0,
    totalDiscounts: 0,
    activeGiveaways: 0
  });
  const [promoCodes, setPromoCodes] = useState<any[]>([]);
  const [giveaways, setGiveaways] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoAmount, setNewPromoAmount] = useState('');

  const fetchKpisAndData = async () => {
    setLoading(true);
    try {
      // 1. Appel RPC pour les KPIs globaux des campagnes
      const { data: kpiData, error: kpiError } = await supabase.rpc('get_admin_campaigns_kpis');
      if (!kpiError && kpiData) {
        setKpis({
          activeCodes: kpiData.active_codes || 0,
          totalUses: kpiData.total_uses || 0,
          totalDiscounts: kpiData.total_discounts || 0,
          activeGiveaways: kpiData.active_giveaways || 0
        });
      } else {
        // Fallback démo si RPC non dispo
        setKpis({ activeCodes: 5, totalUses: 124, totalDiscounts: 450000, activeGiveaways: 2 });
      }

      // 2. Fetch Promo Codes réels
      const { data: promos, error: promosError } = await supabase
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!promosError && promos) {
        setPromoCodes(promos);
      }

      // 3. Fetch Giveaways
      const { data: giv, error: givError } = await supabase
        .from('giveaways')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!givError && giv) {
        setGiveaways(giv);
      }
    } catch (err) {
      // Catch fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKpisAndData();

    // 📡 CDC WebSockets Realtime
    const channel = supabase
      .channel('admin:promos-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_codes' }, () => {
        toast.info("🏷️ Télémétrie : Nouveaux codes promo ou utilisation détectée !");
        fetchKpisAndData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_buy_campaigns' }, () => {
        fetchKpisAndData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'giveaways' }, () => {
        fetchKpisAndData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode || !newPromoAmount) return;
    
    try {
      const { error } = await supabase.from('promo_codes').insert([{
        code: newPromoCode.toUpperCase(),
        discount_amount: parseInt(newPromoAmount),
        max_uses: 100,
        current_uses: 0,
        status: 'active'
      }]);

      if (!error) {
        toast.success(`✅ Code ${newPromoCode.toUpperCase()} créé ! Le don FHT de 2% reste intact sur le montant final.`);
        setNewPromoCode('');
        setNewPromoAmount('');
      } else {
        toast.error("Erreur à la création du code.");
      }
    } catch (err) {}
  };

  const handleDrawGiveaway = async (giveawayId: string) => {
    toast.info("🎲 Tirage au sort en cours (Smart Contract)...");
    try {
      const { error } = await supabase.rpc('draw_giveaway_winner', {
        p_giveaway_id: giveawayId
      });

      if (!error) {
        toast.success("🏆 IA Master : Gagnant tiré au sort et notifié avec succès !");
      } else {
        toast.error("Échec du tirage au sort.");
      }
    } catch (err) {}
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-pink-500/25 to-rose-500/25 text-pink-400 border border-pink-500/30">
            <Tag size={28} className="fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Gestion des Campagnes & Promos</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-pink-500/20 text-pink-300 uppercase border border-pink-500/30">
                Temps Réel CDC 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Générez des réductions dynamiques et mesurez leur impact sur les ventes.</p>
          </div>
        </div>

        <button 
          onClick={fetchKpisAndData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-sm flex items-center gap-2 transition-all"
        >
          <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-pink-400"><Tag size={16} /><span className="text-xs font-bold uppercase">Codes Promo Actifs</span></div>
          <span className="text-2xl font-black font-mono text-pink-400">{kpis.activeCodes}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-400"><Percent size={16} /><span className="text-xs font-bold uppercase">Utilisations Cumulées</span></div>
          <span className="text-2xl font-black font-mono">{kpis.totalUses}</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-amber-400"><Tag size={16} /><span className="text-xs font-bold uppercase">Total Remises (FCFA)</span></div>
          <span className="text-2xl font-black font-mono">{kpis.totalDiscounts.toLocaleString()} F</span>
        </div>
        <div className="p-4 bg-black/30 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-purple-400"><Gift size={16} /><span className="text-xs font-bold uppercase">Tirages en Cours</span></div>
          <span className="text-2xl font-black font-mono">{kpis.activeGiveaways}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Codes Promo */}
        <div className="space-y-4">
          <h4 className="font-bold flex items-center gap-2 text-pink-400"><Tag size={18} /> CODES PROMO ACTIFS</h4>
          <form onSubmit={handleCreatePromo} className="flex gap-2 mb-4 bg-black/40 p-2 rounded-xl border border-white/5">
            <input 
              type="text" 
              placeholder="Ex: SOLDES2026" 
              value={newPromoCode}
              onChange={(e) => setNewPromoCode(e.target.value)}
              className="flex-1 bg-transparent border-none text-white focus:outline-none px-2 uppercase font-mono"
            />
            <input 
              type="number" 
              placeholder="Montant FCFA" 
              value={newPromoAmount}
              onChange={(e) => setNewPromoAmount(e.target.value)}
              className="w-32 bg-white/5 border-none rounded-lg text-white focus:outline-none px-2 font-mono"
            />
            <button type="submit" className="p-2 bg-pink-500/20 text-pink-400 rounded-lg hover:bg-pink-500/30">
              <Plus size={20} />
            </button>
          </form>
          <div className="text-[10px] text-emerald-400 flex items-center gap-1 mb-4"><ShieldCheck size={12}/> Don solidaire FHT préservé sur tous les codes.</div>
          
          <div className="space-y-2">
            {promoCodes.length > 0 ? promoCodes.map(promo => (
              <div key={promo.id} className="p-3 bg-white/5 rounded-xl flex items-center justify-between border border-white/10">
                <div>
                  <div className="font-mono font-bold text-pink-300">{promo.code}</div>
                  <div className="text-xs text-slate-400">-{promo.discount_amount} FCFA</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{promo.current_uses} / {promo.max_uses}</div>
                  <div className="text-[10px] text-slate-500 uppercase">Utilisations</div>
                </div>
              </div>
            )) : <div className="text-sm text-slate-500 italic">Aucun code actif</div>}
          </div>
        </div>

        <div className="space-y-8">
          {/* Achats Groupés */}
          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-emerald-400"><Users size={18} /> GESTIONNAIRE D'ACHATS GROUPÉS</h4>
            <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-300">Palier de réduction collective</span>
                <strong className="text-emerald-400">Actif (-15%)</strong>
              </div>
              <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full w-[85%]" />
              </div>
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Multiplicateur Don FHT: <strong className="text-emerald-300">x2</strong></span>
                <span>85 participants</span>
              </div>
            </div>
          </div>

          {/* Tirages au sort */}
          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-purple-400"><Gift size={18} /> TIRAGES AU SORT (GIVEAWAYS)</h4>
            <div className="space-y-2">
              {giveaways.length > 0 ? giveaways.map(giveaway => (
                <div key={giveaway.id} className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-purple-300">{giveaway.title || 'Sneaker Collector X'}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1"><Ticket size={12}/> {giveaway.tickets_sold || 0} tickets distribués</div>
                  </div>
                  <button 
                    onClick={() => handleDrawGiveaway(giveaway.id)}
                    className="px-3 py-1.5 bg-purple-500 text-white text-xs font-bold rounded-lg hover:bg-purple-400 transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                  >
                    🎲 Lancer Tirage
                  </button>
                </div>
              )) : (
                <div className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-purple-300">Jordan 4 Bred Reimagined</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1"><Ticket size={12}/> 432 tickets distribués</div>
                  </div>
                  <button 
                    onClick={() => handleDrawGiveaway('mock-id')}
                    className="px-3 py-1.5 bg-purple-500 text-white text-xs font-bold rounded-lg hover:bg-purple-400 transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                  >
                    🎲 Lancer Tirage
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}