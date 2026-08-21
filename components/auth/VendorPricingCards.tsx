'use client';

import { useState } from 'react';
import { Check, Info, Sparkles, ShieldCheck, Heart, Radio, Layers, Wallet } from 'lucide-react';

type PlanTier = 'free' | 'basic' | 'pro' | 'vip';

type PricingPlan = {
  id: PlanTier;
  name: string;
  priceFcfa: number;
  fhtDonation: number;
  description: string;
  features: string[];
  isPopular?: boolean;
  color: string;
};

type VendorPricingCardsProps = {
  selectedPlan?: PlanTier;
  onSelectPlan: (plan: PlanTier, priceFcfa: number) => void;
  isDarkMode?: boolean;
};

export default function VendorPricingCards({ 
  selectedPlan = 'basic', 
  onSelectPlan, 
  isDarkMode = true 
}: VendorPricingCardsProps) {
  const [currency, setCurrency] = useState<'XOF' | 'EUR' | 'USD'>('XOF');

  // Taux de conversion fixes
  const RATES = {
    XOF: 1,
    EUR: 1 / 655.957, // Taux fixe FCFA UEMOA
    USD: 1 / 600 // Taux indicatif moyen
  };

  const formatPrice = (fcfa: number) => {
    if (currency === 'XOF') {
      return `${fcfa.toLocaleString()} FCFA`;
    }
    const rate = RATES[currency];
    const converted = fcfa * rate;
    const symbol = currency === 'EUR' ? '€' : '$';
    return `${converted.toFixed(2)} ${symbol}`;
  };

  const plans: PricingPlan[] = [
    {
      id: 'free',
      name: 'Gratuit',
      priceFcfa: 0,
      fhtDonation: 0,
      description: 'Idéal pour tester la plateforme et débuter.',
      color: 'from-slate-500 to-slate-600',
      features: [
        'Jusqu’à 5 produits max',
        '1 image par produit',
        'Tableau de bord standard',
        'Sans Reels ni essayage AR',
        'Support communautaire'
      ]
    },
    {
      id: 'basic',
      name: 'Basic',
      priceFcfa: 10000,
      fhtDonation: 200,
      description: 'L’essentiel pour vendre vos premières pièces.',
      color: 'from-blue-500 to-[#00E5FF]',
      features: [
        'Jusqu’à 25 produits',
        '3 images par produit',
        'Diffusion SMS basique',
        'Rétrocession 200 FCFA à la FHT',
        'Statistiques de base'
      ]
    },
    {
      id: 'pro',
      name: 'Pro Business',
      priceFcfa: 25000,
      fhtDonation: 500,
      description: 'Pour les marques de streetwear actives.',
      isPopular: true,
      color: 'from-purple-500 to-[#FF7A00]',
      features: [
        'Jusqu’à 100 produits',
        'Multi-variantes de produits',
        'In-Stream Reels d’achat direct',
        'Badge Boutique Vérifiée 🌟',
        'Rétrocession 500 FCFA à la FHT',
        'Support prioritaire 24/7'
      ]
    },
    {
      id: 'vip',
      name: 'Premium Collector',
      priceFcfa: 50000,
      fhtDonation: 1000,
      description: 'Visibilité maximale et outils technologiques de pointe.',
      color: 'from-emerald-500 to-amber-500',
      features: [
        'Nombre de produits illimité',
        'Cabine d’essayage virtuel AR 3D 🕶️',
        'Live Shopping avec dons live',
        'Certification Blockchain Heaven Terrence',
        'Rétrocession 1 000 FCFA à la FHT',
        'Accompagnement marketing dédié'
      ]
    }
  ];

  return (
    <div className="space-y-8 w-full">
      {/* Commutateur de devise */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h4 className={`text-sm font-bold uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Formules d’Abonnement Marchand
          </h4>
          <p className="text-xs text-slate-400">
            Choisissez la formule adaptée à votre boutique. 2% de chaque formule mensuelle sont reversés à la Fondation FHT.
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 shrink-0">
          {(['XOF', 'EUR', 'USD'] as const).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => setCurrency(cur)}
              className={`px-3 py-1.5 rounded-lg text-xxs font-black tracking-wider transition-all cursor-pointer ${
                currency === cur
                  ? 'bg-gradient-to-r from-[#00E5FF] to-purple-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* Grille de Tarifs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => onSelectPlan(plan.id, plan.priceFcfa)}
              className={`relative rounded-3xl p-5 border flex flex-col justify-between transition-all hover:scale-[1.02] cursor-pointer duration-300 ${
                isSelected
                  ? 'border-[#00E5FF] bg-[#0E244E]/80 shadow-[0_0_30px_rgba(0,229,255,0.15)]'
                  : isDarkMode
                  ? 'border-white/10 bg-black/20 hover:border-white/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'
              }`}
            >
              {/* Popular Tag */}
              {plan.isPopular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-gradient-to-r from-purple-500 to-[#FF7A00] text-white shadow-md flex items-center gap-1">
                  <Sparkles size={10} /> Populaire
                </span>
              )}

              <div className="space-y-4">
                {/* Header */}
                <div>
                  <h5 className={`text-base font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {plan.name}
                  </h5>
                  <p className="text-xxs text-slate-400 mt-1 min-h-[32px]">{plan.description}</p>
                </div>

                {/* Price Display */}
                <div className="border-t border-white/5 pt-3">
                  <span className={`text-2xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {formatPrice(plan.priceFcfa)}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium"> / mois</span>
                </div>

                {/* FHT Donation Indicator */}
                {plan.fhtDonation > 0 ? (
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xxs font-semibold">
                    <Heart size={12} className="shrink-0 animate-pulse" />
                    <span>Rétrocède {formatPrice(plan.fhtDonation)} à la FHT</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-500/10 border border-slate-500/20 text-slate-400 text-xxs font-semibold">
                    <Info size={12} className="shrink-0" />
                    <span>Aucun reversement FHT (Gratuit)</span>
                  </div>
                )}

                {/* Features List */}
                <ul className="space-y-2.5 pt-2 border-t border-white/5">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xxs text-slate-300">
                      <Check size={12} className="text-[#00E5FF] shrink-0 mt-0.5" />
                      <span className="leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <button
                  type="button"
                  className={`w-full py-2.5 rounded-xl text-xxs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#00E5FF] to-purple-500 text-slate-950 shadow-md font-black'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {isSelected && <ShieldCheck size={14} />}
                  {isSelected ? 'Sélectionné' : 'Choisir cette formule'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
