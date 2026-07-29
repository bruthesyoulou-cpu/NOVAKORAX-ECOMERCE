'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Heart, Sparkles, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

type SmartCartDonationProps = {
  isDarkMode: boolean;
  cartTotal: number; // Montant total actuel du panier en FCFA
  onAddDonation: (donationAmount: number) => void;
};

export default function SmartCartDonationIntegration({ isDarkMode, cartTotal, onAddDonation }: SmartCartDonationProps) {
  const [manualDonation, setManualDonation] = useState<number>(0);
  const [customManual, setCustomManual] = useState<string>('');

  // Règle automatique : 100 FCFA versés dès que le total dépasse ou égale 10 000 FCFA
  const isAutomaticDonationEligible = cartTotal >= 10000;
  const automaticDonationAmount = isAutomaticDonationEligible ? 100 : 0;

  const handleManualSelect = (amount: number) => {
    setManualDonation(amount);
    setCustomManual('');
    onAddDonation(amount);
    toast.success(`🤝 Don solidaire manuel de ${amount.toLocaleString()} FCFA ajouté au panier IA !`);
  };

  const handleCustomManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customManual);
    if (!val || val <= 0) return;
    setManualDonation(val);
    onAddDonation(val);
    toast.success(`🤝 Don solidaire manuel de ${val.toLocaleString()} FCFA ajouté au panier IA !`);
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête Panier IA & Fondation */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Heart size={24} className="fill-[#00E5FF]/20" />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Passerelle Panier IA ⇄ Fondation HT</h4>
            <p className="text-[11px] text-slate-400">Supervision en temps réel par l'IA Master</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase">
          Actif ✓
        </span>
      </div>

      {/* Règle Automatique des 100 FCFA */}
      <div className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
        isAutomaticDonationEligible 
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
          : 'bg-white/5 border-white/10 text-slate-400'
      }`}>
        <Sparkles size={20} className="shrink-0 text-[#00E5FF] mt-0.5" />
        <div className="space-y-1">
          <span className="text-xs font-black uppercase tracking-wider text-white">Don Automatique Solidaire (Seuil 10k FCFA)</span>
          <p className="text-[11px] leading-relaxed">
            {isAutomaticDonationEligible 
              ? "✓ Seuil atteint ! 100 FCFA sont automatiquement versés à la Fondation au nom de votre profil acheteur."
              : `Encore ${(10000 - cartTotal).toLocaleString()} FCFA d'achats pour déclencher automatiquement le versement solidaire de 100 FCFA.`}
          </p>
        </div>
      </div>

      {/* Option de Don Manuel dans le Panier IA */}
      <div className="space-y-3 pt-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">Ajouter un don solidaire manuel (Optionnel) :</label>
        <div className="grid grid-cols-3 gap-2">
          {[500, 1000, 2500].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => handleManualSelect(val)}
              className={`py-3 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                manualDonation === val 
                  ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 border-transparent shadow-[0_0_15px_rgba(255,122,0,0.4)]' 
                  : 'bg-white/5 border-white/10 text-white hover:border-white/30'
              }`}
            >
              +{val} FCFA
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomManualSubmit} className="flex gap-2 pt-1">
          <input
            type="number"
            placeholder="Autre montant de don libre..."
            value={customManual}
            onChange={(e) => setCustomManual(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#00E5FF]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs cursor-pointer shadow-md hover:opacity-90 shrink-0"
          >
            Donner
          </button>
        </form>
      </div>

      {/* Résumé des contributions solidaires dans le panier */}
      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between text-xs font-mono">
        <span className="text-slate-400">Total Contributions Solidaires :</span>
        <span className="font-black text-[#00E5FF]">
          {(automaticDonationAmount + manualDonation).toLocaleString()} FCFA
        </span>
      </div>

    </div>
  );
}