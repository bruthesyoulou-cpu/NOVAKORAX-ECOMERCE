'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Bot, Zap, RefreshCw, ShieldCheck, Award, Star } from 'lucide-react';

type VendorScore = {
  id: string;
  shop_id: string;
  global_score: number;
  average_rating: number;
  reliability_percent: number;
  fht_karma_points: number;
  average_dispatch_minutes: number;
  shops: {
    name: string;
    slug: string;
    logo_url: string;
  } | null;
};

export default function VendorKoraxScoreAdmin() {
  const [scores, setScores] = useState<VendorScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState<string | null>(null);

  useEffect(() => {
    fetchScores();
  }, []);

  const fetchScores = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vendor_korax_scores')
        .select(`
          *,
          shops (
            name,
            slug,
            logo_url
          )
        `)
        .order('global_score', { ascending: false });

      if (data && !error) {
        setScores(data as unknown as VendorScore[]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async (shopId: string) => {
    setRecalculating(shopId);
    toast.info("⚡ IA Master : Recalcul de l'indice en cours...");
    try {
      const { error } = await supabase.rpc('calculate_vendor_korax_score', { p_shop_id: shopId });
      if (!error) {
        toast.success(`✨ Indice Korax recalculé avec succès !`);
        await fetchScores();
      } else {
        toast.error("Erreur lors du recalcul de l'indice.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRecalculating(null);
    }
  };

  const getScoreInfo = (score: number) => {
    if (score >= 900) return { color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', label: 'Maître Artisan & Protecteur FHT', stroke: '#34d399' };
    if (score >= 750) return { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', label: 'Boutique Recommandée KATH', stroke: '#22d3ee' };
    return { color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', label: 'Vendeur Engagé', stroke: '#fbbf24' };
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Synchronisation avec IA Master...</div>;
  }

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-black uppercase text-white flex items-center gap-2 mb-4">
        <Bot size={16} className="text-[#00E5FF]" /> Supervision des Indices Vendeurs
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scores.map((score) => {
          const info = getScoreInfo(score.global_score);
          const circumference = 2 * Math.PI * 36;
          const strokeDashoffset = circumference - ((score.global_score / 1000) * circumference);

          return (
            <div key={score.id} className={`p-5 rounded-2xl bg-black/40 border ${info.border} shadow-lg relative overflow-hidden group hover:bg-black/60 transition-all`}>
              
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 overflow-hidden">
                    {score.shops?.logo_url ? (
                      <img src={score.shops.logo_url} alt="logo" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500"><Star size={16} /></div>
                    )}
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-sm truncate max-w-[120px]">{score.shops?.name || 'Boutique Inconnue'}</h5>
                    <span className={`text-[9px] font-mono font-bold uppercase ${info.color}`}>{info.label}</span>
                  </div>
                </div>
              </div>

              {/* Jauge Circulaire */}
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="36" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                    <circle 
                      cx="40" cy="40" r="36" fill="transparent" 
                      stroke={info.stroke} strokeWidth="8" 
                      strokeDasharray={circumference} 
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-black text-white">{score.global_score}</span>
                  </div>
                </div>
                
                <div className="flex-1 space-y-2 text-xs font-mono text-slate-300">
                  <div className="flex justify-between">
                    <span>Satisfaction</span>
                    <span className="font-bold text-white">{score.average_rating.toFixed(1)}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Réactivité</span>
                    <span className="font-bold text-white">{score.reliability_percent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Karma FHT</span>
                    <span className="font-bold text-white">{score.fht_karma_points}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/5">
                <button
                  onClick={() => handleRecalculate(score.shop_id)}
                  disabled={recalculating === score.shop_id}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#00E5FF] text-xs font-bold transition-all flex items-center justify-center gap-2 border border-[#00E5FF]/20"
                >
                  {recalculating === score.shop_id ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
                  ⚡ Recalculer l'Indice par l'IA Master
                </button>
              </div>

            </div>
          );
        })}
        {scores.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-400 font-mono text-sm border border-dashed border-white/10 rounded-2xl">
            Aucun score vendeur trouvé.
          </div>
        )}
      </div>
    </div>
  );
}
