'use client';

import React, { useState, useEffect } from 'react';
import { Award, TrendingUp, Shield, MapPin, Zap, Star } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export default function DeliveryStatsReport() {
  const [stats, setStats] = useState({
    karma: 150,
    score: 120,
    deliveriesCount: 28,
    punctuality: 98,
    kmTraveled: 142
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from('profiles')
          .select('karma_points, korax_score')
          .eq('id', user.id)
          .single();

        const { data: courier } = await supabase
          .from('couriers')
          .select('total_deliveries')
          .eq('profile_id', user.id)
          .single();

        if (profile) {
          setStats(prev => ({
            ...prev,
            karma: profile.karma_points || 150,
            score: profile.korax_score || 120,
            deliveriesCount: courier?.total_deliveries || prev.deliveriesCount
          }));
        }
      } catch (e) {
        console.error("Erreur de chargement des statistiques terrain :", e);
      }
    }
    loadStats();
  }, []);

  // Déterminer le rang Karma
  const getKarmaRank = (score: number) => {
    if (score >= 200) return { label: 'Coursier Légende 🏆', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
    if (score >= 100) return { label: 'Coursier Élite 👑', color: 'text-[#00E5FF] border-cyan-500/30 bg-cyan-500/10' };
    return { label: 'Coursier Certifié ⭐', color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' };
  };

  const rank = getKarmaRank(stats.score);

  return (
    <div className="p-5 rounded-3xl bg-black/40 border border-white/10 space-y-6 backdrop-blur-xl">
      
      {/* En-tête des Statistiques */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-2">
        <div className="space-y-0.5">
          <h4 className="text-xs font-black uppercase text-[#00E5FF] tracking-wider flex items-center gap-2">
            <Award size={16} /> Performances & Impact Terrain
          </h4>
          <p className="text-[10px] text-slate-400">Rapports d'activité terrain de Novakorax</p>
        </div>
        <div className={`px-3 py-1 rounded-full border text-[10px] font-bold font-mono text-center w-fit ${rank.color}`}>
          {rank.label}
        </div>
      </div>

      {/* Cartes Clés */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono">KORAX KARMA</span>
          <div className="text-lg font-black text-white flex items-center gap-1">
            <Zap size={16} className="text-amber-400 fill-amber-400 animate-pulse" /> {stats.karma} pts
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono">TAUX DE PONCTUALITÉ</span>
          <div className="text-lg font-black text-emerald-400 font-mono">
            {stats.punctuality}%
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono">KILOMÈTRES PARCOURUS</span>
          <div className="text-lg font-black text-white flex items-center gap-1 font-mono">
            <MapPin size={16} className="text-[#FF7A00]" /> {stats.kmTraveled} km
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className="text-[10px] text-slate-400 font-mono">LIVRAISONS TOTALES</span>
          <div className="text-lg font-black text-white font-mono">
            {stats.deliveriesCount} courses
          </div>
        </div>
      </div>

      {/* Graphiques SVG Simples et Haute Fidélité */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* Graphique 1 : Volume Hebdomadaire */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
          <span className="text-[10px] font-mono text-slate-400 block">VOLUME HEBDOMADAIRE</span>
          
          <div className="h-32 flex items-end justify-between gap-2 pt-4 px-2">
            {[
              { day: 'Lun', val: 5 },
              { day: 'Mar', val: 8 },
              { day: 'Mer', val: 12 },
              { day: 'Jeu', val: 6 },
              { day: 'Ven', val: 15 },
              { day: 'Sam', val: 20 },
              { day: 'Dim', val: 10 }
            ].map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="text-[9px] font-mono text-slate-400">{d.val}</div>
                <div 
                  className="w-full bg-gradient-to-t from-cyan-500 to-[#00E5FF] rounded-t-md transition-all duration-500 hover:opacity-90"
                  style={{ height: `${(d.val / 25) * 80}%` }}
                />
                <span className="text-[8px] font-mono text-slate-500">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Graphique 2 : Karma & Score Progression */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
          <span className="text-[10px] font-mono text-slate-400 block">FIABILITÉ DU PROFIL</span>
          
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400">Score Qualité Course</span>
                <span className="text-cyan-400 font-mono">{stats.score} / 150</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <div className="bg-[#00E5FF] h-full rounded-full" style={{ width: `${(stats.score / 150) * 100}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400">Taux Litiges Résolus</span>
                <span className="text-emerald-400 font-mono">100%</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <div className="bg-emerald-400 h-full rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            <div className="flex gap-2 p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[10px] text-cyan-300 items-start">
              <Shield size={14} className="shrink-0 mt-0.5 text-cyan-400" />
              <p>Votre score Korax Karma garantit votre priorité sur l'attribution intelligente des courses premium.</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
