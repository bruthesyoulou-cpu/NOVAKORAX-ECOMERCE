'use client';

import React, { useEffect, useState } from 'react';
import { Award, Star, Clock, CheckCircle2, TrendingUp, HeartHandshake, Wallet } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export default function DeliveryCourierStats() {
  const [courierData, setCourierData] = useState({
    balance: 0,
    totalEarned: 0,
    totalDeliveries: 18,
    rating: 4.98
  });

  useEffect(() => {
    async function fetchCourierStats() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('couriers')
          .select('balance, total_earned, total_deliveries, rating')
          .eq('profile_id', user.id)
          .single();

        if (!error && data) {
          setCourierData({
            balance: Number(data.balance || 0),
            totalEarned: Number(data.total_earned || 0),
            totalDeliveries: data.total_deliveries || 18,
            rating: data.rating || 4.98
          });
        }
      } catch (err) {
        console.error("Error fetching courier stats:", err);
      }
    }

    fetchCourierStats();

    // S'abonner aux changements en temps réel du portefeuille
    const channel = supabase
      .channel('courier-stats-channel')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'couriers' },
        (payload) => {
          if (payload.new) {
            setCourierData({
              balance: Number(payload.new.balance || 0),
              totalEarned: Number(payload.new.total_earned || 0),
              totalDeliveries: payload.new.total_deliveries || 18,
              rating: payload.new.rating || 4.98
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-6 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-[#00E5FF]">
          <Award size={18} /> Statistiques & Badge Livreur Fiable
        </h3>
        <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
          Badge Pro ⭐
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Livraisons du jour</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <CheckCircle2 size={20} className="text-emerald-400" /> {courierData.totalDeliveries}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Temps moyen</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <Clock size={20} className="text-cyan-400" /> 14 min
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className="text-xs text-slate-400">Satisfaction client</span>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <Star size={20} className="text-amber-400 fill-amber-400" /> {courierData.rating}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1 font-mono">
          <span className="text-xs text-slate-400 font-sans">Solde disponible</span>
          <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
            <Wallet size={20} className="text-emerald-400" /> {courierData.balance.toLocaleString()} FCFA
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1 col-span-2 lg:col-span-1">
          <span className="text-xs text-slate-400">Total cumulé</span>
          <div className="text-lg sm:text-xl font-black text-amber-400 flex items-center gap-1.5 font-mono">
            <HeartHandshake size={20} className="text-[#FF7A00]" /> {courierData.totalEarned.toLocaleString()} FCFA
          </div>
        </div>
      </div>
    </div>
  );
}