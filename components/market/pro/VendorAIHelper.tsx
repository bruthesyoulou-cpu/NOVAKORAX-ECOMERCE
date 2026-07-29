'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, AlertTriangle, Tag, Heart, ShieldCheck, CheckCircle2 } from 'lucide-react';

type VendorAIHelperProps = {
  isDarkMode: boolean;
  isAdminBypass: boolean;
  vendorTier: 'basic' | 'pro' | 'premium';
};

export default function VendorAIHelper({ isDarkMode, isAdminBypass, vendorTier }: VendorAIHelperProps) {
  const [promoDiscount, setPromoDiscount] = useState<number>(15);
  const [fdtContribution, setFdtContribution] = useState<number>(5); // Pourcentage reversé à la Fondation

  const handleGenerateSmartPromo = () => {
    toast.success(`✨ IA Market : Campagne promo dynamique de -${promoDiscount}% générée et appliquée sur le Market !`);
  };

  const handleUpdateFoundationShare = (val: number) => {
    setFdtContribution(val);
    toast.success(`🤝 Fondation FHT : Micro-don de ${val}% configuré sur vos ventes.`);
  };

  return (
    <div className={`p-6 rounded-3xl border space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-purple-500/30 text-white' : 'bg-white border-purple-500/30 text-slate-900'
    }`}>
      
      {/* En-tête IA */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Sparkles size={24} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Supervision & Assistant IA Market</h4>
            <p className="text-xs text-slate-400">IA Master Heaven Terrence & IA Market en action.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
          Actif 🤖
        </span>
      </div>

      {/* Grille des outils IA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. Alertes intelligentes & Suivi */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
          <h5 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <AlertTriangle size={16} /> Alertes Intelligentes en Direct
          </h5>
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
              <span>⚠️ Produit "Tshirt Oversize Black" : Stock bas (3 unités)</span>
              <span className="text-[10px] font-bold text-amber-400">Alerte IA</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
              <span>🚚 Commande #402 : Livreur en route (Tracking GPS actif)</span>
              <span className="text-[10px] font-bold text-emerald-400">À l'heure</span>
            </div>
          </div>
        </div>

        {/* 2. Campagnes Promo Dynamiques IA */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
          <h5 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <Tag size={16} /> Générateur de Promos Dynamiques IA
          </h5>
          <p className="text-xs text-slate-400">L'IA analyse vos ventes et génère automatiquement des réductions ciblées.</p>
          <div className="flex items-center gap-3 pt-2">
            <input 
              type="range" 
              min="5" 
              max="50" 
              value={promoDiscount} 
              onChange={(e) => setPromoDiscount(Number(e.target.value))}
              className="w-full accent-[#FF7A00]" 
            />
            <span className="text-xs font-mono font-bold text-[#FF7A00]">-{promoDiscount}%</span>
          </div>
          <button 
            onClick={handleGenerateSmartPromo}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-md"
          >
            Lancer la Campagne Promo IA
          </button>
        </div>

      </div>

      {/* 3. Synchronisation Fondation (Réservé Premium / Admin Bypass) */}
      {(vendorTier === 'premium' || isAdminBypass) && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-[#00E5FF]/10 border border-purple-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
              <Heart size={16} className="fill-current text-rose-400" /> Synchronisation Solidaire Fondation FHT
            </h5>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">VIP Premium</span>
          </div>
          <p className="text-xs text-slate-300">
            En tant que boutique Premium, configurez le pourcentage de vos ventes reversé automatiquement à la Heaven Terrence Foundation pour renforcer l'impact solidaire.
          </p>
          <div className="flex flex-wrap gap-2">
            {[2, 5, 10, 15].map((val) => (
              <button
                key={val}
                onClick={() => handleUpdateFoundationShare(val)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  fdtContribution === val ? 'bg-rose-500 text-white shadow-lg' : 'bg-white/10 hover:bg-white/20 text-slate-300'
                }`}
              >
                {val}% par vente
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}