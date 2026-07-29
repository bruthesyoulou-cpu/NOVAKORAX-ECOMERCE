'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Check, ShieldCheck, Zap, Crown, Bot, CreditCard, Smartphone, Coins } from 'lucide-react';
import { STORE_TIERS, StoreTier } from '@/components/market/pro/storeTiersConfig';

type SubscriptionPlan = 'basic' | 'business' | 'premium';
type PaymentMethod = 'card' | 'mobile' | 'crypto';

type VendorSubscriptionStepProps = {
  isDarkMode: boolean;
  onCompleteSubscription: (plan: SubscriptionPlan, payment: PaymentMethod) => void;
  forcedAdminBypass?: boolean;
};

export default function VendorSubscriptionStep({ isDarkMode, onCompleteSubscription, forcedAdminBypass = false }: VendorSubscriptionStepProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('business');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success(
        forcedAdminBypass 
          ? "🛡️ Mode Superviseur Admin Actif : Accès Total validé !" 
          : "🚀 Contrat validé par IA Market & IA Master ! Dashboard Pro activé."
      );
      onCompleteSubscription(forcedAdminBypass ? 'premium' : selectedPlan, paymentMethod);
    }, 1500);
  };

  return (
    <div className={`space-y-6 animate-fadeIn w-full max-w-4xl mx-auto p-6 rounded-3xl border backdrop-blur-xl shadow-2xl ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-black/80 border-[#00E5FF]/40 text-white'
    }`}>
      
      {/* En-tête standard (Pas de bouton de bypass, aucune mention visible) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Bot size={22} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase text-white tracking-wider">
              Étape 3 : Sélection du Contrat Vendeur & Abonnement
            </h3>
            <p className="text-[11px] text-slate-400">
              Supervision IA Market & IA Master (Sécurité & Conformité)
            </p>
          </div>
        </div>

        <div className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
          Dossier Validé (48h)
        </div>
      </div>

      {/* Suggestion IA Market */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00E5FF]/10 to-purple-500/10 border border-[#00E5FF]/30 flex items-start gap-3">
        <Bot size={20} className="text-[#00E5FF] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1">
          <span className="font-black text-[#00E5FF] uppercase">Recommandation IA Market :</span>
          <p>Basé sur le profil de votre boutique, nous vous recommandons le forfait **Business** pour maximiser votre catalogue et vos ventes avec le fil d'actualité média.</p>
        </div>
      </div>

      {/* Grille des Abonnements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Forfait Basic */}
        <div 
          onClick={() => setSelectedPlan('basic')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
            selectedPlan === 'basic' 
              ? 'bg-[#0E244E]/90 border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)]' 
              : 'bg-white/5 border-white/10 hover:border-white/30'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">{STORE_TIERS.basic.name}</span>
              <ShieldCheck size={18} className="text-slate-400" />
            </div>
            <h4 className="text-base font-black text-white">Pour débuter</h4>
            <p className="text-lg font-mono font-black text-[#00E5FF]">15 000 <span className="text-xs">FCFA/mois</span></p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-white/10">
              <li className="flex items-center gap-2"><Check size={14} className="text-cyan-400" /> Catalogue limité (5 produits)</li>
              <li className="flex items-center gap-2"><Check size={14} className="text-cyan-400" /> Formulaire simplifié & Logo/Bio</li>
              <li className="flex items-center gap-2 text-slate-500"><span className="text-rose-500 font-bold">✕</span> Pas de fil média IA</li>
            </ul>
          </div>
          <div className="mt-6 pt-3 text-center text-[10px] font-mono text-cyan-400 uppercase">
            {selectedPlan === 'basic' ? '✓ Sélectionné' : 'Choisir Basic'}
          </div>
        </div>

        {/* Forfait Business (Pro) */}
        <div 
          onClick={() => setSelectedPlan('business')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative ${
            selectedPlan === 'business' 
              ? 'bg-[#0E244E]/90 border-[#00E5FF] shadow-[0_0_25px_rgba(0,229,255,0.4)]' 
              : 'bg-white/5 border-white/10 hover:border-white/30'
          }`}
        >
          <div className="absolute -top-3 right-4 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 text-[9px] font-black uppercase">
            Populaire
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#00E5FF] uppercase">{STORE_TIERS.business.name}</span>
              <Zap size={18} className="text-[#FF7A00]" />
            </div>
            <h4 className="text-base font-black text-white">Pro & Croissance</h4>
            <p className="text-lg font-mono font-black text-[#FF7A00]">35 000 <span className="text-xs">FCFA/mois</span></p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-white/10">
              <li className="flex items-center gap-2"><Check size={14} className="text-cyan-400" /> Catalogue illimité & Formulaire complet</li>
              <li className="flex items-center gap-2"><Check size={14} className="text-cyan-400" /> Fil média & IA + Stats avancées</li>
              <li className="flex items-center gap-2"><Check size={14} className="text-cyan-400" /> Livreurs partenaires & Tracking GPS</li>
            </ul>
          </div>
          <div className="mt-6 pt-3 text-center text-[10px] font-mono text-[#00E5FF] uppercase font-bold">
            {selectedPlan === 'business' ? '✓ Sélectionné' : 'Choisir Business'}
          </div>
        </div>

        {/* Forfait Premium */}
        <div 
          onClick={() => setSelectedPlan('premium')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
            selectedPlan === 'premium' 
              ? 'bg-[#0E244E]/90 border-[#FF7A00] shadow-[0_0_20px_rgba(255,122,0,0.3)]' 
              : 'bg-white/5 border-white/10 hover:border-white/30'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase">{STORE_TIERS.premium.name}</span>
              <Crown size={18} className="text-amber-400" />
            </div>
            <h4 className="text-base font-black text-white">Exclusif & Illimité</h4>
            <p className="text-lg font-mono font-black text-amber-400">75 000 <span className="text-xs">FCFA/mois</span></p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-white/10">
              <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> Options AR/VR (essai virtuel)</li>
              <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> Support prioritaire 24/7 & Badge Premium</li>
              <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> Relation Fondation FHT (micro-don)</li>
            </ul>
          </div>
          <div className="mt-6 pt-3 text-center text-[10px] font-mono text-amber-400 uppercase font-bold">
            {selectedPlan === 'premium' ? '✓ Sélectionné' : 'Choisir Premium'}
          </div>
        </div>

      </div>

      {/* Modes de paiement multi-canal */}
      <div className="space-y-3 pt-2">
        <label className="text-xs font-bold uppercase text-slate-300">Mode de paiement sécurisé (IA Market)</label>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setPaymentMethod('mobile')}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
              paymentMethod === 'mobile' ? 'bg-cyan-500/20 border-[#00E5FF] text-white' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <Smartphone size={16} className="text-[#00E5FF]" /> Mobile Money
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('card')}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
              paymentMethod === 'card' ? 'bg-cyan-500/20 border-[#00E5FF] text-white' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <CreditCard size={16} className="text-[#FF7A00]" /> Carte Bancaire
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('crypto')}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
              paymentMethod === 'crypto' ? 'bg-cyan-500/20 border-[#00E5FF] text-white' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <Coins size={16} className="text-amber-400" /> Crypto / USDT
          </button>
        </div>
      </div>

      {/* Bouton de validation finale */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
        <p className="text-[11px] text-slate-400 italic">
          * Essai gratuit de 7 jours inclus, renouvellement automatique géré par l'IA.
        </p>
        <button
          disabled={isProcessing}
          onClick={handleSubscribe}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all flex items-center gap-2"
        >
          {isProcessing ? "Sécurisation IA en cours..." : "Activer mon Compte Vendeur Pro →"}
        </button>
      </div>

    </div>
  );
}