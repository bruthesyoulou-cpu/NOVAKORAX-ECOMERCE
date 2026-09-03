'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Heart, ShieldAlert, Award } from 'lucide-react';

type VendorKarma = {
  shop_id: string;
  fht_karma_points: number;
  shops: {
    name: string;
  } | null;
};

export default function VendorKarmaBadgeAdmin() {
  const [karmas, setKarmas] = useState<VendorKarma[]>([]);
  const [loading, setLoading] = useState(true);
  const [bonusReason, setBonusReason] = useState('');
  const [granting, setGranting] = useState<string | null>(null);

  useEffect(() => {
    fetchKarmas();
  }, []);

  const fetchKarmas = async () => {
    try {
      const { data, error } = await supabase
        .from('vendor_korax_scores')
        .select('shop_id, fht_karma_points, shops(name)')
        .order('fht_karma_points', { ascending: false });
      
      if (data && !error) {
        setKarmas(data as unknown as VendorKarma[]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const grantBonus = async (shopId: string, currentKarma: number) => {
    if (!bonusReason.trim()) {
      toast.error("Veuillez saisir un motif pour l'ajustement souverain.");
      return;
    }
    
    setGranting(shopId);
    toast.info("🛡️ Super Admin : Octroi du Bonus d'Honneur en cours...");

    try {
      // Met a jour le karma directement 
      const { error: updateError } = await supabase
        .from('vendor_korax_scores')
        .update({ fht_karma_points: currentKarma + 50 })
        .eq('shop_id', shopId);

      if (updateError) throw updateError;

      // Inscription dans l'historique
      await supabase.from('vendor_score_history').insert({
        shop_id: shopId,
        previous_score: 0,
        new_score: 0,
        reason: `[SUPER ADMIN BONUS KARMA +50] : ${bonusReason}`
      });

      toast.success("✨ Bonus d'Honneur octroyé avec succès !");
      setBonusReason('');
      await fetchKarmas();
    } catch (err) {
      toast.error("Échec de l'ajustement souverain.");
    } finally {
      setGranting(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Chargement des données Karma FHT...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
          <Heart size={20} />
        </div>
        <div>
          <h4 className="text-sm font-black uppercase text-white">Badges de Confiance & Solidarité FHT</h4>
          <p className="text-[10px] text-slate-400 font-mono">Volume des dons 2% et ajustements souverains</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {karmas.map((v) => (
          <div key={v.shop_id} className="p-5 rounded-2xl bg-black/40 border border-rose-500/20 flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h5 className="font-bold text-white uppercase text-xs">{v.shops?.name || 'Boutique Inconnue'}</h5>
                <span className="text-[10px] text-rose-400 font-mono flex items-center gap-1 mt-1">
                  <Award size={12} /> Total Karma: {v.fht_karma_points} pts
                </span>
              </div>
              <div className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 text-[9px] font-black uppercase border border-rose-500/30">
                Solidaire FHT
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
              <label className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                <ShieldAlert size={12} className="text-amber-400" /> Motif de l'Ajustement Souverain
              </label>
              <input 
                type="text" 
                placeholder="Ex: Régularisation litige ou Action Humanitaire Extra..."
                value={bonusReason}
                onChange={(e) => setBonusReason(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 outline-none focus:border-rose-500/50"
              />
              <button
                onClick={() => grantBonus(v.shop_id, v.fht_karma_points)}
                disabled={granting === v.shop_id}
                className="w-full py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-black uppercase transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)] disabled:opacity-50"
              >
                {granting === v.shop_id ? 'Traitement en cours...' : 'OCTROYER BONUS D\'HONNEUR (+50 KARMA)'}
              </button>
            </div>
          </div>
        ))}
        {karmas.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
            Aucune donnée Karma disponible.
          </div>
        )}
      </div>
    </div>
  );
}
