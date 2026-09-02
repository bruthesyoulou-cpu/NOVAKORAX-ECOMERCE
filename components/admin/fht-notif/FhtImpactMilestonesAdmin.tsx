'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { PlusCircle, Send, Heart, MapPin } from 'lucide-react';

export default function FhtImpactMilestonesAdmin() {
  const [events, setEvents] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Formulaire
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Éducation');
  const [metricLabel, setMetricLabel] = useState('');
  const [metricCount, setMetricCount] = useState('');
  const [funds, setFunds] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_impact_events')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        setEvents(data);
      }
    } catch (err) {}
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !metricLabel || !metricCount) return;
    
    setIsSubmitting(true);
    try {
      // Insertion d'un nouvel événement (la RPC broadcast_fht_impact_milestone l'insère et notifie)
      // Note: Le prompt demandait d'appeler broadcast_fht_impact_milestone
      const { error } = await supabase.rpc('broadcast_fht_impact_milestone', {
        p_title: title,
        p_category: category,
        p_metric_label: metricLabel,
        p_metric_count: Number(metricCount),
        p_funds_fcfa: Number(funds) || 0
      });

      if (!error) {
        toast.success("Jalon d'impact diffusé !");
        setTitle('');
        setMetricLabel('');
        setMetricCount('');
        setFunds('');
        setLocation('');
        fetchEvents();
      } else {
        toast.error(`Erreur RPC: ${error.message}`);
      }
    } catch (err) {} finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <form onSubmit={handleBroadcast} className="p-6 rounded-2xl bg-black/40 border border-[#00E5FF]/20 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PlusCircle size={16} /> Publier un Nouveau Jalon d'Impact (RPC)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <input 
            type="text" placeholder="Titre (ex: Distribution de rentrée)..." value={title} onChange={e => setTitle(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" required
          />
          <select value={category} onChange={e => setCategory(e.target.value)} className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]">
            <option value="Éducation" className="bg-slate-900">Éducation</option>
            <option value="Santé" className="bg-slate-900">Santé & Soins</option>
            <option value="Alimentation" className="bg-slate-900">Alimentation</option>
            <option value="Secours" className="bg-slate-900">Secours d'urgence</option>
          </select>
          <input 
            type="text" placeholder="Libellé (ex: Kits Scolaires Distribués)..." value={metricLabel} onChange={e => setMetricLabel(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]" required
          />
          <input 
            type="number" placeholder="Compteur (ex: 500)..." value={metricCount} onChange={e => setMetricCount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] font-mono" required
          />
          <input 
            type="number" placeholder="Budget alloué (FCFA)..." value={funds} onChange={e => setFunds(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] font-mono"
          />
          <input 
            type="text" placeholder="Zone géographique..." value={location} onChange={e => setLocation(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
        </div>

        <button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-2">
          <Send size={16} /> {isSubmitting ? 'Publication...' : 'Diffuser le Jalon'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(ev => (
          <div key={ev.id} className="p-5 rounded-2xl bg-black/50 border border-white/10 flex flex-col justify-between">
            <div>
              <span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                {ev.category}
              </span>
              <h5 className="font-bold text-white text-sm mt-2">{ev.title}</h5>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                <Heart size={14} className="text-rose-500" />
                <span className="font-bold text-white">{ev.metric_count}</span> {ev.metric_label}
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-emerald-400">{ev.funds_fcfa?.toLocaleString()} FCFA</span>
              <span className="text-[10px] text-slate-500 font-mono">
                {new Date(ev.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucun jalon publié pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}
