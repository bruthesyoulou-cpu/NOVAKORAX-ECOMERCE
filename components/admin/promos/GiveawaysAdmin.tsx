'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Gift, Dices, Award, RefreshCw } from 'lucide-react';

interface Giveaway {
  id: string;
  title: string;
  prize_description: string;
  min_karma_required: number;
  total_entries: number;
  status: 'upcoming' | 'active' | 'drawn';
  winner_id: string | null;
  drawn_at: string | null;
}

export default function GiveawaysAdmin() {
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [drawingId, setDrawingId] = useState<string | null>(null);

  useEffect(() => {
    fetchGiveaways();
  }, []);

  const fetchGiveaways = async () => {
    try {
      const { data, error } = await supabase
        .from('giveaways')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setGiveaways(data as Giveaway[]);
      }
    } catch (err) {}
  };

  const handleDrawWinner = async (giveawayId: string) => {
    setDrawingId(giveawayId);
    toast.info("Lancement de la sélection aléatoire cryptographique...");
    
    // Animation UX avant l'appel RPC réel
    setTimeout(async () => {
      try {
        const { data, error } = await supabase.rpc('draw_giveaway_winner', { p_giveaway_id: giveawayId });
        
        if (!error && data) {
          toast.success("Tirage terminé ! Le gagnant a été notifié par IA Master.");
          
          // Simulation WebSocket Notification
          const channel = supabase.channel('giveaway_alerts');
          await channel.send({
            type: 'broadcast',
            event: 'winner_drawn',
            payload: { giveawayId, winnerId: data.winner_id }
          });
          supabase.removeChannel(channel);
          
          fetchGiveaways();
        } else {
          toast.error("Erreur lors du tirage. La RPC a échoué ou aucun participant n'est éligible.");
        }
      } catch (err) {
      } finally {
        setDrawingId(null);
      }
    }, 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/40 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3 text-purple-400">
          <div className="p-3 bg-purple-500/20 rounded-xl">
            <Gift size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase">Tirages au Sort & Loteries Collectors</h3>
            <p className="text-xs text-slate-400">Gérez les Giveaways basés sur le système Korax Karma.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {giveaways.map(giveaway => (
          <div key={giveaway.id} className="bg-black/50 border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
            {/* Effet lumineux si drawn */}
            {giveaway.status === 'drawn' && (
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/20 blur-3xl rounded-full"></div>
            )}
            
            <div className="space-y-3 mb-6 relative z-10">
              <span className={`px-2 py-1 rounded text-[10px] font-black uppercase border inline-block ${
                giveaway.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 
                giveaway.status === 'drawn' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 
                'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {giveaway.status === 'drawn' ? 'Tirage Effectué' : giveaway.status}
              </span>
              <h4 className="text-base font-black text-white">{giveaway.title}</h4>
              <p className="text-xs text-slate-400">{giveaway.prize_description}</p>
              
              <div className="flex items-center gap-3 mt-4 text-[11px] font-bold text-slate-300">
                <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded"><Award size={12} className="text-amber-400"/> Min {giveaway.min_karma_required} Karma</div>
                <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded"><UsersIcon /> {giveaway.total_entries} Participants</div>
              </div>
            </div>

            <div className="relative z-10 mt-auto pt-4 border-t border-white/10">
              {giveaway.status === 'active' ? (
                <button
                  onClick={() => handleDrawWinner(giveaway.id)}
                  disabled={drawingId !== null}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-white font-black text-xs uppercase tracking-wider hover:opacity-90 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {drawingId === giveaway.id ? <RefreshCw size={16} className="animate-spin" /> : <Dices size={16} />}
                  {drawingId === giveaway.id ? "Cryptographie en cours..." : "Lancer le tirage en direct"}
                </button>
              ) : giveaway.status === 'drawn' ? (
                <div className="text-center p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <span className="text-xs font-black uppercase text-amber-400">Gagnant Sécurisé ✓</span>
                  <p className="text-[10px] text-slate-400 font-mono truncate mt-1">ID: {giveaway.winner_id}</p>
                </div>
              ) : (
                <button disabled className="w-full py-2.5 rounded-xl bg-white/5 text-slate-500 font-bold text-xs uppercase cursor-not-allowed">
                  En Attente
                </button>
              )}
            </div>
          </div>
        ))}
        {giveaways.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucun giveaway configuré.
          </div>
        )}
      </div>
    </div>
  );
}

function UsersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  );
}
