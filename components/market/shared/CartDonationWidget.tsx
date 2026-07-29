'use client';

import { useState } from 'react';
import { Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

type CartDonationWidgetProps = {
  isDarkMode: boolean;
  cartTotal: number;
  onUpdateDonation: (amount: number) => void;
};

export default function CartDonationWidget({ isDarkMode, cartTotal, onUpdateDonation }: CartDonationWidgetProps) {
  const [selectedManualDonation, setSelectedManualDonation] = useState<number>(0);

  // Règle automatique : 100 FCFA si le panier dépasse ou égale 10 000 FCFA
  const isAutoEligible = cartTotal >= 10000;
  const autoAmount = isAutoEligible ? 100 : 0;

  const handleSelectManual = (amount: number) => {
    const newAmount = selectedManualDonation === amount ? 0 : amount;
    setSelectedManualDonation(newAmount);
    onUpdateDonation(newAmount);
    if (newAmount > 0) {
      toast.success(`🤝 Don solidaire de ${newAmount} FCFA ajouté au tunnel de paiement !`);
    } else {
      toast.info("Don manuel retiré du panier.");
    }
  };

  return (
    <div className={`p-4 rounded-2xl border space-y-3 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30 text-white' : 'bg-slate-50 border-[#00E5FF]/30 text-slate-900'
    }`}>
      
      {/* En-tête Widget Panier Solidaire */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#FF7A00]/20 text-[#FF7A00]">
            <Heart size={16} className="fill-[#FF7A00]" />
          </div>
          <div>
            <h5 className="text-xs font-black uppercase tracking-wider">Option Solidaire FHT</h5>
            <p className="text-[10px] text-slate-400">Soutenez la Fondation Heaven Terrence</p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 uppercase">
          Actif ✓
        </span>
      </div>

      {/* Alerte Don Automatique */}
      {isAutoEligible ? (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>Seuil 10k atteint : <strong>+100 FCFA</strong> versés automatiquement à la Fondation.</span>
        </div>
      ) : (
        <div className="text-[10px] text-slate-400">
          Encore {(10000 - cartTotal).toLocaleString()} FCFA pour déclencher le micro-don automatique de 100 FCFA.
        </div>
      )}

      {/* Choix rapide de don manuel direct dans le panier */}
      <div className="space-y-1.5 pt-1">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">Ajouter un soutien libre :</label>
        <div className="grid grid-cols-3 gap-2">
          {[500, 1000, 2000].map((amt) => {
            const isSelected = selectedManualDonation === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => handleSelectManual(amt)}
                className={`py-2 rounded-xl border text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 border-transparent shadow-md' 
                    : 'bg-black/40 border-white/10 text-white hover:border-white/30'
                }`}
              >
                +{amt} FCFA
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}