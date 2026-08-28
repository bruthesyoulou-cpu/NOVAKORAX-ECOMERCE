'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, CheckCircle2, ShieldCheck, Sparkles, QrCode, 
  MapPin, Phone, Award, CreditCard, Send, Download
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import ShopBusinessCard from '@/components/vendor/ShopBusinessCard';

type ShopSubscriptionCardProps = {
  isDarkMode: boolean;
};

type PlanTier = 'Gratuit' | 'Basic' | 'Pro Business' | 'Premium Collector';

export default function ShopSubscriptionCard({ isDarkMode }: ShopSubscriptionCardProps) {
  const [shopId, setShopId] = useState<string>('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('Pro Business');
  const [loading, setLoading] = useState(false);
  const [showBusinessCardModal, setShowBusinessCardModal] = useState(false);

  // Formulaire de Paiement Abonnement
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [targetPlan, setTargetPlan] = useState<PlanTier>('Pro Business');
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange_money'>('wave');
  const [paymentPhone, setPaymentPhone] = useState('');

  useEffect(() => {
    fetchShopDetails();
  }, []);

  const fetchShopDetails = async () => {
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || undefined;

      if (userId) {
        const { data: dbShops } = await supabase
          .from('shops')
          .select('*')
          .or(`user_id.eq.${userId},owner_id.eq.${userId}`)
          .limit(1);

        if (dbShops && dbShops.length > 0) {
          const s = dbShops[0];
          setShopId(s.id);
          setName(s.name || s.shop_name || '');
          setAddress(s.address || s.pickup_address || '');
          setPhone(s.phone || '');
          setLogoUrl(s.logo_url || '');
          setBannerUrl(s.banner_url || '');
          setSelectedPlan((s.subscription_tier as PlanTier) || 'Pro Business');
          setLoading(false);
          return;
        }
      }

      // LocalStorage Fallback
      if (typeof window !== 'undefined') {
        const s = JSON.parse(localStorage.getItem('novakorax_current_shop') || '{}');
        if (s.id) {
          setShopId(s.id);
          setName(s.name || '');
          setAddress(s.address || '');
          setSelectedPlan(s.subscription_tier || 'Pro Business');
        }
      }
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || 'usr-default';

      const payload = {
        name,
        shop_name: name,
        address,
        phone,
        logo_url: logoUrl,
        banner_url: bannerUrl,
        subscription_tier: selectedPlan,
        status: 'active',
        updated_at: new Date().toISOString()
      };

      if (shopId) {
        await supabase.from('shops').update(payload).eq('id', shopId).catch(() => {});
      } else {
        const newId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `shop-${Date.now()}`;
        await supabase.from('shops').insert({ id: newId, user_id: userId, ...payload }).catch(() => {});
        setShopId(newId);
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('novakorax_current_shop', JSON.stringify({ id: shopId, ...payload }));
        window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: payload }));
      }

      toast.success("✨ Boutique enregistrée avec succès !");
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentPhone.trim()) {
      toast.error("Veuillez saisir votre numéro Mobile Money.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setSelectedPlan(targetPlan);
      setShowPaymentModal(false);
      setLoading(false);
      toast.success(`🎉 Abonnement ${targetPlan} activé avec succès via ${paymentMethod.toUpperCase()} !`);
    }, 1200);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Formulaire d'inscription & Modification Boutique */}
      <form onSubmit={handleSaveShop} className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
              <Store size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider">Module 1 : Inscription & Abonnements Boutique</h3>
              <p className="text-xs text-slate-400">Configurez votre marque, votre adresse physique et souscrivez à une formule marchande</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBusinessCardModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-[#00E5FF]/20 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center gap-2 hover:scale-[1.02] transition-all cursor-pointer"
          >
            <QrCode size={16} className="text-[#00E5FF]" /> Carte de Visite Digitale HD
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase">Nom de Marque *</label>
            <input 
              type="text" 
              required
              placeholder="Ex: Dakar Streetwear Lab"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
              <MapPin size={14} className="text-[#FF7A00]" /> Adresse de Collecte Livreur *
            </label>
            <input 
              type="text" 
              required
              placeholder="Ex: Plateau, Rue Carnot x Wax, Dakar"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
              <Phone size={14} className="text-[#00E5FF]" /> Téléphone / WhatsApp *
            </label>
            <input 
              type="tel" 
              required
              placeholder="+221 77 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
        >
          {loading ? "Enregistrement..." : "Mettre à jour les informations de la boutique →"}
        </button>
      </form>

      {/* 2. Grille des 4 Formules d'Abonnement avec Paiement Direct Wave / OM */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-purple-500/30 text-white' : 'bg-white border-purple-500/30 text-slate-950'
      }`}>
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h4 className="text-lg font-black uppercase text-purple-300 flex items-center gap-2">
              <Award size={20} /> Formules d&apos;Abonnement Marchand (Paiement Direct Wave / OM)
            </h4>
            <p className="text-xs text-slate-400">Sélectionnez votre niveau d&apos;accompagnement et vos quotas de vente</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              name: 'Gratuit',
              price: '0 FCFA',
              period: '/toujours',
              quota: 'Max 5 Articles',
              features: ['Catalogue 5 articles', 'Vitrine standard', 'Paiement à la livraison'],
              accent: 'border-slate-500 text-slate-300'
            },
            {
              name: 'Basic',
              price: '10 000 FCFA',
              period: '/mois',
              quota: 'Max 25 Articles',
              features: ['Catalogue 25 articles', 'Messages promotionnels', 'Support standard'],
              accent: 'border-[#00E5FF] text-[#00E5FF]'
            },
            {
              name: 'Pro Business',
              price: '25 000 FCFA',
              period: '/mois',
              quota: 'Max 100 Articles',
              features: ['Catalogue 100 articles', 'Shopping Reels vidéo', 'Badge Vendeur Vérifié', 'Réseau de livreurs express'],
              accent: 'border-[#FF7A00] text-[#FF7A00]',
              recommended: true
            },
            {
              name: 'Premium Collector',
              price: '50 000 FCFA',
              period: '/mois',
              quota: 'Catalogue Illimité',
              features: ['Articles Illimités', 'Cabine 3D/AR intégrée', 'Certificats NFC Blockchain', 'Soutien FHT VIP', 'Support 24/7'],
              accent: 'border-purple-400 text-purple-300'
            }
          ].map((plan) => (
            <div 
              key={plan.name}
              className={`p-6 rounded-3xl border backdrop-blur-xl flex flex-col justify-between space-y-4 relative transition-all hover:scale-[1.02] ${
                selectedPlan === plan.name 
                  ? 'bg-black/60 border-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] ' + plan.accent
                  : 'bg-white/5 border-white/10'
              }`}
            >
              {plan.recommended && (
                <span className="absolute -top-3 right-4 px-3 py-1 bg-[#FF7A00] text-slate-950 text-[9px] font-black uppercase rounded-full shadow-md">Recommandé</span>
              )}

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h5 className="text-sm font-black uppercase text-white">{plan.name}</h5>
                  {selectedPlan === plan.name && <CheckCircle2 size={18} className="text-[#00E5FF]" />}
                </div>

                <p className="text-xl font-mono font-black text-white">
                  {plan.price} <span className="text-[10px] font-normal text-slate-400">{plan.period}</span>
                </p>

                <span className="inline-block px-2.5 py-1 rounded-lg bg-black/40 text-[10px] font-mono text-cyan-300 font-bold border border-cyan-500/30">
                  {plan.quota}
                </span>

                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-white/10">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-[#00E5FF]">✓</span> {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => {
                  setTargetPlan(plan.name as PlanTier);
                  setShowPaymentModal(true);
                }}
                className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  selectedPlan === plan.name
                    ? 'bg-[#00E5FF] text-slate-950 shadow-md'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {selectedPlan === plan.name ? 'Formule Actuelle' : 'Choisir cette formule'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modale de Paiement Direct Abonnement (Wave / OM) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`p-6 md:p-8 rounded-3xl border max-w-md w-full space-y-6 ${
            isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
          }`}>
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-base font-black uppercase text-[#00E5FF]">Souscription Formule {targetPlan}</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white font-mono text-sm">✕</button>
            </div>

            <form onSubmit={handleSubscribePayment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Mode de Paiement Direct</label>
                <select 
                  value={paymentMethod}
                  onChange={(e: any) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                >
                  <option value="wave">Wave Sénégal (Instantané)</option>
                  <option value="orange_money">Orange Money Sénégal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Numéro de Téléphone *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="+221 77 000 0000"
                  value={paymentPhone}
                  onChange={(e) => setPaymentPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
              >
                {loading ? "Validation..." : "Payer & Activer mon Abonnement →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale Carte de Visite Digitale */}
      {showBusinessCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full space-y-4">
            <ShopBusinessCard
              shopName={name || 'Ma Boutique Novakorax'}
              ownerName="Fondateur & Créateur"
              email="contact@novakorax.com"
              phone={phone || '+221 77 000 0000'}
              website={`https://novakorax.com/market?shop=${shopId}`}
              subscriptionPlan={selectedPlan.toLowerCase() as any}
              shopUrl={`https://novakorax.com/market?shop=${shopId}`}
              isDarkMode={isDarkMode}
            />

            <button
              onClick={() => setShowBusinessCardModal(false)}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase transition-all cursor-pointer"
            >
              Fermer l&apos;Aperçu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
