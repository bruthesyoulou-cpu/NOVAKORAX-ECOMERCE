'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Users, Timer, ShoppingBag, Heart } from 'lucide-react';

interface GroupBuyCampaign {
  id: string;
  product_id: string;
  campaign_code: string;
  tier_1_buyers: number;
  tier_1_discount: number;
  tier_2_buyers: number;
  tier_2_discount: number;
  tier_3_buyers: number;
  tier_3_discount: number;
  current_buyers: number;
  expires_at: string;
  status: 'active' | 'completed' | 'expired';
}

export default function GroupBuysAdmin() {
  const [campaigns, setCampaigns] = useState<GroupBuyCampaign[]>([]);

  useEffect(() => {
    fetchCampaigns();

    const channel = supabase
      .channel('public:group_buy_campaigns')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_buy_campaigns' }, payload => {
        fetchCampaigns(); // Rafraîchissement temps réel
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from('group_buy_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setCampaigns(data as GroupBuyCampaign[]);
      }
    } catch (err) {}
  };

  const getProgressWidth = (current: number, max: number) => {
    return Math.min(100, (current / max) * 100);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3 text-[#FF7A00]">
          <div className="p-3 bg-[#FF7A00]/20 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase">Achats Groupés (Social Commerce)</h3>
            <p className="text-xs text-slate-400">Suivi en temps réel des sessions de paniers partagés.</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center gap-2 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
          <Heart size={14} className="text-pink-400" />
          <span className="text-[10px] font-black uppercase tracking-wider text-pink-400">Multiplicateur Solidarité FHT x2 Actif</span>
        </div>
      </div>

      {/* Liste des campagnes actives */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {campaigns.map(campaign => (
          <div key={campaign.id} className="bg-black/50 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400">SESSION ACTIVE</span>
                <h4 className="text-lg font-black text-white tracking-widest">{campaign.campaign_code}</h4>
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-black uppercase border ${
                campaign.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 
                campaign.status === 'completed' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border-[#00E5FF]/30' : 
                'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {campaign.status}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold text-slate-300 mb-6 bg-white/5 p-3 rounded-xl border border-white/5">
              <div className="flex items-center gap-1.5"><ShoppingBag size={14} className="text-amber-400" /> {campaign.current_buyers} Acheteurs</div>
              <div className="flex items-center gap-1.5"><Timer size={14} className="text-[#00E5FF]" /> Exp. {new Date(campaign.expires_at).toLocaleDateString()}</div>
            </div>

            {/* Paliers visuels */}
            <div className="space-y-4">
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between text-[10px] font-black uppercase text-slate-400">
                  <span>Palier 1 ({campaign.tier_1_buyers} acheteurs = -{campaign.tier_1_discount}%)</span>
                  <span>{getProgressWidth(campaign.current_buyers, campaign.tier_1_buyers).toFixed(0)}%</span>
                </div>
                <div className="flex h-1.5 overflow-hidden bg-white/10 rounded-full">
                  <div style={{ width: `${getProgressWidth(campaign.current_buyers, campaign.tier_1_buyers)}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-emerald-500 transition-all"></div>
                </div>
              </div>
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between text-[10px] font-black uppercase text-slate-400">
                  <span>Palier 2 ({campaign.tier_2_buyers} acheteurs = -{campaign.tier_2_discount}%)</span>
                  <span>{getProgressWidth(campaign.current_buyers, campaign.tier_2_buyers).toFixed(0)}%</span>
                </div>
                <div className="flex h-1.5 overflow-hidden bg-white/10 rounded-full">
                  <div style={{ width: `${getProgressWidth(campaign.current_buyers, campaign.tier_2_buyers)}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#00E5FF] transition-all"></div>
                </div>
              </div>
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between text-[10px] font-black uppercase text-slate-400">
                  <span>Palier 3 ({campaign.tier_3_buyers} acheteurs = -{campaign.tier_3_discount}%)</span>
                  <span>{getProgressWidth(campaign.current_buyers, campaign.tier_3_buyers).toFixed(0)}%</span>
                </div>
                <div className="flex h-1.5 overflow-hidden bg-white/10 rounded-full">
                  <div style={{ width: `${getProgressWidth(campaign.current_buyers, campaign.tier_3_buyers)}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#FF7A00] transition-all"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucun achat groupé actif.
          </div>
        )}
      </div>
    </div>
  );
}
