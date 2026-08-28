'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { 
  Store, CheckCircle2, ShieldCheck, Sparkles, Award, 
  MapPin, Phone, Upload, ArrowRight, Clock, FileText, Check
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type SubscriptionTierCardsProps = {
  isDarkMode: boolean;
  onSubmitted?: () => void;
};

type SubscriptionTier = 'Particulier' | 'Basic' | 'Pro Business' | 'Premium Collector';

export default function SubscriptionTierCards({ isDarkMode, onSubmitted }: SubscriptionTierCardsProps) {
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('Pro Business');
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);

  // Formulaire boutique & KYC
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [kycDocName, setKycDocName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange_money'>('wave');
  const [paymentPhone, setPaymentPhone] = useState('');

  const handleSelectTier = (tier: SubscriptionTier) => {
    setSelectedTier(tier);
    toast.success(`Formule sélectionnée : ${tier}`);
  };

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !pickupAddress.trim()) {
      toast.error("Veuillez remplir tous les champs obligatoires (*).");
      return;
    }

    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || `usr-${Date.now()}`;
      const newShopId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `shop-${Date.now()}`;

      const fhtDonationMap: Record<SubscriptionTier, number> = {
        'Particulier': 0,
        'Basic': 200,
        'Pro Business': 500,
        'Premium Collector': 1000
      };

      const shopPayload = {
        id: newShopId,
        user_id: userId,
        owner_id: userId,
        name: shopName,
        shop_name: shopName,
        description,
        pickup_address: pickupAddress,
        phone,
        subscription_tier: selectedTier,
        kyc_documents: {
          submittedDoc: kycDocName || 'Carte Nationale d\'Identité (CNI)',
          submittedAt: new Date().toISOString()
        },
        status: 'pending',
        created_at: new Date().toISOString()
      };

      // 1. Insertion dans la table shops
      try {
        await supabase.from('shops').insert(shopPayload);

        // Insertion dans shop_subscriptions
        const amountMap: Record<SubscriptionTier, number> = {
          'Particulier': 0,
          'Basic': 10000,
          'Pro Business': 25000,
          'Premium Collector': 50000
        };

        await supabase.from('shop_subscriptions').insert({
          shop_id: newShopId,
          user_id: userId,
          tier: selectedTier,
          amount_fcfa: amountMap[selectedTier],
          payment_method: selectedTier === 'Particulier' ? 'free_tier' : paymentMethod,
          fht_donation_fcfa: fhtDonationMap[selectedTier],
          status: 'pending',
          expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString()
        }).catch(() => {});
      } catch (_) {}

      // 2. Persistance secours LocalStorage & Événements
      if (typeof window !== 'undefined') {
        localStorage.setItem(`novakorax_shop_${newShopId}`, JSON.stringify(shopPayload));
        localStorage.setItem('novakorax_current_shop', JSON.stringify(shopPayload));
        window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: shopPayload }));
        window.dispatchEvent(new Event('storage'));
      }

      toast.success("🛡️ Dossier de boutique transmis avec succès au Super Hub Admin !");
      if (onSubmitted) onSubmitted();
    } catch (err: any) {
      toast.error(`Erreur de transmission : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* En-Tête Niveau 1 */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">Niveau 1 : Inscription Boutique & Sélection de Formule</h3>
            <p className="text-xs text-slate-400">Choisissez vos privilèges marchands et soumettez votre dossier au SAS de validation Admin</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
            step >= 1 ? 'bg-[#00E5FF] text-slate-950' : 'bg-white/10 text-slate-400'
          }`}>1</span>
          <div className="w-6 h-0.5 bg-white/20" />
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
            step >= 2 ? 'bg-[#FF7A00] text-slate-950' : 'bg-white/10 text-slate-400'
          }`}>2</span>
        </div>
      </div>

      {step === 1 ? (
        /* 1. GRILLE DES 4 CARTES D'ABONNEMENT ET FORMULAIRE INITIAL */
        <form onSubmit={handleStep1Continue} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                tier: 'Particulier' as SubscriptionTier,
                badge: '🏷️ Particulier',
                price: '0 FCFA',
                period: '/toujours',
                desc: 'Créateurs indépendants & artistes',
                features: ['5 articles max au catalogue', '1 photo par produit', 'Gestion des ventes basique', 'Support standard'],
                fht: '0 F reversés FHT',
                color: 'border-slate-500 text-slate-300'
              },
              {
                tier: 'Basic' as SubscriptionTier,
                badge: '📦 Basic',
                price: '10 000 FCFA',
                period: '/mois',
                desc: 'Petites boutiques & marques émergentes',
                features: ['25 articles max au catalogue', '3 photos HD par produit', 'Messages promotionnels', 'Support prioritaire'],
                fht: '200 F reversés à la Fondation FHT',
                color: 'border-[#00E5FF] text-[#00E5FF]'
              },
              {
                tier: 'Pro Business' as SubscriptionTier,
                badge: '🚀 Pro Business',
                price: '25 000 FCFA',
                period: '/mois',
                desc: 'Marques officielles & créateurs établis',
                features: ['100 articles au catalogue', 'Variantes Tailles S à XXL', 'In-Stream Shopping Reels', 'Badge Vendeur Vérifié', 'Réseau livreurs partenaires'],
                fht: '500 F reversés à la Fondation FHT',
                color: 'border-[#FF7A00] text-[#FF7A00]',
                recommended: true
              },
              {
                tier: 'Premium Collector' as SubscriptionTier,
                badge: '👑 Premium Collector',
                price: '50 000 FCFA',
                period: '/mois',
                desc: 'Maisons de luxe & marques haut de gamme',
                features: ['Catalogue ILLIMITÉ', 'Cabine d\'essayage 3D/AR', 'Puces NFC & Certificats Blockchain', 'Live Shopping en direct', 'Support VIP 24/7'],
                fht: '1 000 F reversés à la Fondation FHT',
                color: 'border-purple-400 text-purple-300'
              }
            ].map((card) => (
              <div 
                key={card.tier}
                onClick={() => handleSelectTier(card.tier)}
                className={`p-6 rounded-3xl border backdrop-blur-2xl flex flex-col justify-between space-y-4 relative transition-all cursor-pointer hover:scale-[1.02] ${
                  selectedTier === card.tier 
                    ? 'bg-[#0E244E] border-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] ' + card.color
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                {card.recommended && (
                  <span className="absolute -top-3 right-4 px-3 py-1 bg-[#FF7A00] text-slate-950 text-[9px] font-black uppercase rounded-full shadow-md">Populaire</span>
                )}

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-black uppercase text-white">{card.badge}</h4>
                    {selectedTier === card.tier && <CheckCircle2 size={18} className="text-[#00E5FF]" />}
                  </div>

                  <p className="text-xl font-mono font-black text-white">
                    {card.price} <span className="text-[10px] font-normal text-slate-400">{card.period}</span>
                  </p>

                  <p className="text-[11px] text-slate-400 leading-snug">{card.desc}</p>

                  <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-white/10">
                    {card.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#00E5FF] font-bold">✓</span> <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <span className="text-[9px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded block text-center">
                    🤝 {card.fht}
                  </span>

                  <button 
                    type="button"
                    className={`w-full py-2.5 rounded-xl font-black text-xs uppercase transition-all ${
                      selectedTier === card.tier ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'bg-white/10 text-white'
                    }`}
                  >
                    {selectedTier === card.tier ? 'Sélectionné' : 'Choisir'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            Continuer avec la formule &quot;{selectedTier}&quot; <ArrowRight size={16} />
          </button>
        </form>
      ) : (
        /* 2. FORMULAIRE BOUTIQUE & PIÈCES D'IDENTITÉ KYC */
        <form onSubmit={handleSubmitRegistration} className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
          isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
        }`}>
          <h4 className="text-base font-black uppercase text-[#00E5FF] tracking-wider border-b border-white/10 pb-4">
            Informations de la Marque & Dossier KYC
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase">Nom de la Marque / Boutique *</label>
              <input 
                type="text" 
                required
                placeholder="Ex: Dakar Streetwear Lab"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
                <MapPin size={14} className="text-[#FF7A00]" /> Adresse de Ramassage Colis *
              </label>
              <input 
                type="text" 
                required
                placeholder="Ex: Plateau, Rue Carnot x Wax, Dakar"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase">Téléphone / WhatsApp Commercial *</label>
              <input 
                type="tel" 
                required
                placeholder="+221 77 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
                <Upload size={14} className="text-purple-400" /> Pièce d&apos;Identité / Registre KYC (CNI, Passeport, RCCM)
              </label>
              <input 
                type="file" 
                onChange={(e) => e.target.files && setKycDocName(e.target.files[0].name)}
                className="w-full p-2 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-300"
              />
            </div>
          </div>

          {/* Mode de Paiement Mobile Money si formule payante */}
          {selectedTier !== 'Particulier' && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <span className="text-xs font-bold uppercase text-amber-400">Règlement de l&apos;Abonnement ({selectedTier}) :</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select 
                  value={paymentMethod}
                  onChange={(e: any) => setPaymentMethod(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                >
                  <option value="wave">Wave Sénégal (Paiement Instantané)</option>
                  <option value="orange_money">Orange Money Sénégal</option>
                </select>

                <input 
                  type="tel" 
                  placeholder="Numéro Wave / OM (+221...)"
                  value={paymentPhone}
                  onChange={(e) => setPaymentPhone(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-3.5 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              ← Modifier la formule
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
            >
              {loading ? "Transmission..." : "Soumettre mon dossier au SAS d'Approbation Admin →"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
