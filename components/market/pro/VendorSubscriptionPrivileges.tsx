'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Crown, CheckCircle2, Sparkles } from 'lucide-react';
import { STORE_TIERS, StoreTier } from './storeTiersConfig';

type VendorSubscriptionPrivilegesProps = {
  isDarkMode: boolean;
  isAdminBypass?: boolean;
  currentVendorTier: StoreTier;
  onTierChange: (tier: StoreTier) => void;
};

export default function VendorSubscriptionPrivileges({
  isDarkMode,
  isAdminBypass = false,
  currentVendorTier,
  onTierChange,
}: VendorSubscriptionPrivilegesProps) {
  const tiers: StoreTier[] = ['basic', 'business', 'premium'];

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
            <Crown className="text-amber-400" size={24} /> Formules d'Abonnement & Privilèges
          </h3>
          <p className="text-xs text-slate-400">Pilotez votre niveau et accédez aux avantages de votre boutique.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiers.map((tierKey) => {
          const tier = STORE_TIERS[tierKey];
          const isSelected = currentVendorTier === tierKey && !isAdminBypass;

          return (
            <div
              key={tierKey}
              onClick={() => {
                onTierChange(tierKey);
                toast.success(`Formule ${tier.name} activée !`);
              }}
              className={`p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between space-y-6 relative overflow-hidden ${
                isSelected || (isAdminBypass && tierKey === 'premium')
                  ? 'bg-gradient-to-b from-[#00E5FF]/10 to-transparent border-[#00E5FF] shadow-[0_0_25px_rgba(0,229,255,0.2)] scale-[1.02]'
                  : 'bg-black/40 border-white/10 hover:border-white/30'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase border ${tier.badgeColor}`}>
                    {tier.name}
                  </span>
                  {isSelected && <CheckCircle2 size={20} className="text-[#00E5FF]" />}
                </div>
                <h4 className="text-lg font-black uppercase tracking-wide text-white">
                  {tierKey === 'basic' ? 'Pour débuter' : tierKey === 'business' ? 'Pro & Croissance' : 'Exclusif & Illimité'}
                </h4>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Sparkles size={14} className="text-[#00E5FF]" />
                  <span>Catalogue : {tier.catalogLimit === 'unlimited' ? 'Illimité' : `${tier.catalogLimit} produits max`}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles size={14} className="text-[#00E5FF]" />
                  <span>Formulaire : {tier.formType === 'complete' ? 'Complet (tailles, couleurs...)' : 'Simplifié (nom, prix, image)'}</span>
                </li>
                {tier.features.gpsCouriers && (
                  <li className="flex items-center gap-2 text-emerald-400 font-bold"><span>✓ Livreurs & Tracking GPS</span></li>
                )}
                {tier.features.arVrOptions && (
                  <li className="flex items-center gap-2 text-purple-300 font-bold"><span>✓ Options AR/VR & Essai virtuel</span></li>
                )}
                {tier.features.foundationMicroDonation && (
                  <li className="flex items-center gap-2 text-rose-400 font-bold"><span>✓ Relation Fondation FHT</span></li>
                )}
              </ul>

              <button
                type="button"
                className={`w-full py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all ${
                  isSelected ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isSelected ? 'Formule Active 👑' : `Choisir ${tier.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}