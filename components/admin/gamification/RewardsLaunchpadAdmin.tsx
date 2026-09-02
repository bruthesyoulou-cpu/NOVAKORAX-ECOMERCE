'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Gift, PlusCircle, CheckCircle2, XCircle } from 'lucide-react';

export default function RewardsLaunchpadAdmin() {
  const [rewards, setRewards] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Formulaire
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState('Digital');
  const [costKarma, setCostKarma] = useState('');

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      const { data, error } = await supabase
        .from('gamification_rewards')
        .select('*')
        .order('karma_cost', { ascending: true });
      
      if (!error && data) {
        setRewards(data);
      }
    } catch (err) {}
  };

  const handleAddReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !costKarma) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('gamification_rewards').insert({
        title,
        description: desc,
        reward_type: type,
        karma_cost: Number(costKarma),
        is_available: true
      });
      
      if (!error) {
        toast.success("🎁 Récompense ajoutée au Launchpad FHT !");
        setTitle('');
        setDesc('');
        setCostKarma('');
        fetchRewards();
      } else {
        toast.error(`Erreur: ${error.message}`);
      }
    } catch (err) {} finally {
      setIsSubmitting(false);
    }
  };

  const toggleAvailability = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('gamification_rewards')
        .update({ is_available: !currentStatus })
        .eq('id', id);
        
      if (!error) {
        toast.success(`Statut modifié: ${!currentStatus ? 'Disponible' : 'Indisponible'}`);
        fetchRewards();
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Formulaire Admin : Ajouter une récompense */}
      <form onSubmit={handleAddReward} className="p-6 rounded-2xl bg-black/30 border border-purple-500/30 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
          <PlusCircle size={16} /> Ajouter une Récompense au Launchpad
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <input 
            type="text"
            placeholder="Titre de la récompense..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-purple-400"
            required
          />
          <input 
            type="text"
            placeholder="Description..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-purple-400"
          />
          <select 
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-purple-400 cursor-pointer"
          >
            <option value="Digital" className="bg-slate-900">Bien Digital (Badge, Titre)</option>
            <option value="Physical" className="bg-slate-900">Bien Physique (Merch)</option>
            <option value="Event" className="bg-slate-900">Accès Événement VIP</option>
          </select>
          <input 
            type="number"
            placeholder="Coût en Karma..."
            value={costKarma}
            onChange={(e) => setCostKarma(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono"
            required
          />
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-[#00E5FF] text-white font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer shadow-md flex items-center gap-2"
        >
          <Gift size={16} /> {isSubmitting ? 'Publication...' : 'Mettre en Ligne'}
        </button>
      </form>

      {/* Liste des Récompenses Launchpad */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Launchpad Actif ({rewards.length} Avantages)</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map(r => (
            <div key={r.id} className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 transition-all ${
              r.is_available ? 'bg-black/40 border-white/10 hover:border-purple-500/40' : 'bg-black/20 border-white/5 opacity-60'
            }`}>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {r.reward_type}
                  </span>
                  <span className={`flex items-center gap-1 text-[10px] font-bold ${r.is_available ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {r.is_available ? <CheckCircle2 size={12}/> : <XCircle size={12}/>}
                    {r.is_available ? 'En ligne' : 'Indisponible'}
                  </span>
                </div>
                <h5 className="font-bold text-white text-sm">{r.title}</h5>
                {r.description && <p className="text-[10px] text-slate-400 mt-1">{r.description}</p>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-sm font-black text-[#00E5FF] font-mono">{r.karma_cost} Karma</span>
                <button 
                  onClick={() => toggleAvailability(r.id, r.is_available)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer"
                >
                  {r.is_available ? 'Désactiver' : 'Activer'}
                </button>
              </div>
            </div>
          ))}
          {rewards.length === 0 && (
            <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
              Aucune récompense sur le Launchpad.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
