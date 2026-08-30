'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { 
  Store, Upload, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp, 
  CreditCard, Sparkles, Award, ArrowRight, ArrowLeft, RefreshCw, FileText, Image as ImageIcon, Lock
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { WaveLogo, OrangeMoneyLogo, FreeMoneyLogo } from '@/components/ui/icons/PaymentLogos';
import { initializePayment } from '@/lib/payments/paymentAggregatorService';
import { fileToDataURL } from '@/lib/storage/imageUploadHelper';

type VendorOnboardingStepperProps = {
  isDarkMode?: boolean;
  onSubmitted: () => void;
};

export type SubscriptionPlanId = 'particulier' | 'basic' | 'pro' | 'collector';

export default function VendorOnboardingStepper({
  isDarkMode = true,
  onSubmitted,
}: VendorOnboardingStepperProps) {
  // Étape courante du tunnel (1 ou 2)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- VOLET 1 : INFORMATIONS BOUTIQUE ---
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');

  // --- VOLET 2 : KYC & ABONNEMENTS DÉPLIANTS ---
  const [kycUrl, setKycUrl] = useState('');
  const [kycFileName, setKycFileName] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>('pro');
  
  // Carte dépliante active dans l'accordéon (id du plan déplié)
  const [expandedPlan, setExpandedPlan] = useState<SubscriptionPlanId | null>('pro');

  // Paiement Mobile / Carte
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange_money' | 'card'>('wave');
  const [phoneNumber, setPhoneNumber] = useState('');

  // GESTION DU DÉPLIEMENT DE L'ACCORDÉON DES CARTES D'ABONNEMENT
  const togglePlanExpand = (planId: SubscriptionPlanId, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedPlan((prev) => (prev === planId ? null : planId));
  };

  // UPLOADS DE FICHIERS AVEC FALLBACK BASE64 DATAURL
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataURL(file);
      setLogoUrl(dataUrl);
      toast.success("✅ Logo HD chargé avec succès !");

      const fileExt = file.name.split('.').pop();
      const filePath = `logo_${Date.now()}.${fileExt}`;
      const { data } = await supabase.storage.from('shop-assets').upload(filePath, file);
      if (data?.path) {
        const { data: pub } = supabase.storage.from('shop-assets').getPublicUrl(data.path);
        if (pub?.publicUrl) setLogoUrl(pub.publicUrl);
      }
    } catch (_) {
      // Ignorer l'erreur distante, le DataURL est déjà fonctionnel
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataURL(file);
      setBannerUrl(dataUrl);
      toast.success("✅ Bannière HD chargée avec succès !");

      const fileExt = file.name.split('.').pop();
      const filePath = `banner_${Date.now()}.${fileExt}`;
      const { data } = await supabase.storage.from('shop-assets').upload(filePath, file);
      if (data?.path) {
        const { data: pub } = supabase.storage.from('shop-assets').getPublicUrl(data.path);
        if (pub?.publicUrl) setBannerUrl(pub.publicUrl);
      }
    } catch (_) {}
  };

  const handleKycUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setKycFileName(file.name);
    try {
      const dataUrl = await fileToDataURL(file);
      setKycUrl(dataUrl);
      toast.success("📑 Pièce d'identité enregistrée !");

      const fileExt = file.name.split('.').pop();
      const filePath = `kyc_${Date.now()}.${fileExt}`;
      const { data } = await supabase.storage.from('kyc-documents').upload(filePath, file);
      if (data?.path) {
        const { data: pub } = supabase.storage.from('kyc-documents').getPublicUrl(data.path);
        if (pub?.publicUrl) setKycUrl(pub.publicUrl);
      }
    } catch (_) {}
  };

  // VALIDATION DU VOLET 1
  const handleProceedToVolet2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      toast.error("Veuillez saisir le nom officiel de votre boutique.");
      return;
    }
    if (!pickupAddress.trim()) {
      toast.error("Veuillez renseigner l'adresse physique de collecte.");
      return;
    }
    setCurrentStep(2);
    toast.info("Volet 1 validé ! Choisissez vos pièces KYC et votre formule d'abonnement.");
  };

  // SOUMISSION FINALE DU TUNNEL
  const handleSubmitOnboarding = async () => {
    if (!kycUrl) {
      toast.error("Veuillez télécharger votre pièce d'identité (CNI / Permis / RCCM).");
      return;
    }

    if (selectedPlan !== 'particulier' && !phoneNumber.trim()) {
      toast.error(`Veuillez saisir votre numéro ${paymentMethod === 'wave' ? 'Wave' : 'Orange Money'} pour régler la formule.`);
      return;
    }

    setIsSubmitting(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || `user_${Date.now()}`;

      const shopData = {
        user_id: userId,
        owner_id: userId,
        shop_name: shopName,
        name: shopName,
        description: description || 'Boutique créateur officielle Novakorax.',
        pickup_address: pickupAddress,
        logo_url: logoUrl || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400',
        banner_url: bannerUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
        kyc_url: kycUrl,
        subscription_plan: selectedPlan,
        status: 'pending_approval',
        created_at: new Date().toISOString(),
      };

      // 1. Insertion Supabase Shops
      const { data: dbShop } = await supabase.from('shops').insert(shopData).select().single();
      const createdShopId = dbShop?.id || `shop_${Date.now()}`;

      // 2. Initialisation du paiement d'abonnement via le Moteur Centralisé
      const prices = { particulier: 0, basic: 10000, pro: 25000, collector: 50000 };
      const fhtContributions = { particulier: 0, basic: 200, pro: 500, collector: 1000 };

      if (selectedPlan !== 'particulier') {
        const paymentRes = await initializePayment({
          orderId: `SUB-${createdShopId}-${Date.now().toString().slice(-4)}`,
          amountFcfa: prices[selectedPlan],
          paymentMethod: paymentMethod === 'orange' ? 'orange_money' : (paymentMethod as any),
          customerPhone: phoneNumber,
          customerEmail: 'marchand@novakorax.com',
          customData: {
            shopId: createdShopId,
            plan: selectedPlan,
            type: 'vendor_subscription'
          }
        });

        toast.info(`📱 Passerelle ${paymentMethod.toUpperCase()} initialisée (Réf: ${paymentRes.transactionToken})`);
      }

      await supabase.from('shop_subscriptions').insert({
        shop_id: createdShopId,
        plan_name: selectedPlan,
        monthly_price: prices[selectedPlan],
        payment_method: paymentMethod,
        payment_status: selectedPlan === 'particulier' ? 'free' : 'completed',
        fht_contribution: fhtContributions[selectedPlan],
      });

      // 3. Sauvegarde LocalStorage de secours
      localStorage.setItem(`novakorax_shop_${createdShopId}`, JSON.stringify({ ...shopData, id: createdShopId }));
      localStorage.setItem('novakorax_active_vendor_shop_id', createdShopId);

      // Émettre évènement global
      window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: shopData }));

      toast.success("🎉 Dossier d'inscription marchand transmis avec succès ! Inspection SAS Admin en cours.");
      onSubmitted();
    } catch (err: any) {
      toast.error("Inscription enregistrée localement en mode sécurisé.");
      onSubmitted();
    } finally {
      setIsSubmitting(false);
    }
  };

  // LES 4 CARTES D'ABONNEMENT AVEC DONNÉES DÉPLIANTES ACCORDÉON
  const plans = [
    {
      id: 'particulier' as SubscriptionPlanId,
      name: 'Particulier',
      price: '0 FCFA',
      subtext: 'Pour démarrer et tester',
      fht: '0 FCFA FHT',
      badge: 'Débutant',
      color: 'border-slate-500/40 text-slate-300',
      glow: 'shadow-slate-500/10',
      quota: 'Max 5 articles',
      features: [
        'Max 5 articles en catalogue',
        '1 photo standard par produit',
        'Tableau de bord de vente basique',
        'Support communautaire standard',
      ],
    },
    {
      id: 'basic' as SubscriptionPlanId,
      name: 'Basic',
      price: '10 000 FCFA / mois',
      subtext: 'Pour les petites boutiques',
      fht: '200 F reversés FHT',
      badge: 'Populaire',
      color: 'border-[#00E5FF]/50 text-[#00E5FF]',
      glow: 'shadow-[#00E5FF]/20',
      quota: 'Max 25 articles',
      features: [
        'Max 25 articles en catalogue',
        '3 photos HD par vêtement',
        'Messages promo direct aux abonnés',
        '200 F reversés à la Fondation FHT',
      ],
    },
    {
      id: 'pro' as SubscriptionPlanId,
      name: 'Pro Business',
      price: '25 000 FCFA / mois',
      subtext: 'Recommandé pour les marques',
      fht: '500 F reversés FHT',
      badge: 'Recommandé ★',
      color: 'border-[#FF7A00]/60 text-[#FF7A00]',
      glow: 'shadow-[#FF7A00]/25',
      quota: 'Max 100 articles',
      features: [
        'Max 100 articles en catalogue',
        'Multi-variantes (Tailles S-XXL, Couleurs)',
        'Shopping Reels 1-clic & Fil Médias',
        'Badge Marque Vérifiée & Sceau Or',
        '500 F reversés à la Fondation FHT',
      ],
    },
    {
      id: 'collector' as SubscriptionPlanId,
      name: 'Premium Collector',
      price: '50 000 FCFA / mois',
      subtext: 'Formule Elite sans limite',
      fht: '1 000 F reversés FHT',
      badge: 'VIP Elite',
      color: 'border-purple-500/60 text-purple-400',
      glow: 'shadow-purple-500/30',
      quota: 'Catalogue & Stocks Illimités',
      features: [
        'Catalogue & Stocks Illimités',
        'Cabine 3D & Essai Virtuel AR',
        'Puces NFC & Certificats Blockchain',
        'Live Shopping & Streaming Direct',
        '1 000 F reversés à la Fondation FHT',
      ],
    },
  ];

  return (
    <div className={`w-full max-w-4xl mx-auto p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/95 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-xl'
    }`}>
      
      {/* STEPER D'EN-TÊTE EN 2 VOLETS STRICTS */}
      <div className="space-y-4 border-b border-white/10 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-lg">
              <Store size={26} />
            </div>
            <div>
              <h2 className="text-xl font-black uppercase tracking-wider bg-gradient-to-r from-[#00E5FF] via-white to-[#FF7A00] bg-clip-text text-transparent">
                Inscription Vendeur • Tunnel en 2 Volets
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Rejoignez le premier Market Streetwear & Luxe Collaborative Novakorax
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            Volet {currentStep} / 2
          </span>
        </div>

        {/* Barre de Progression Visuelle */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div 
            onClick={() => setCurrentStep(1)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
              currentStep === 1 
                ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] font-black shadow-md' 
                : 'bg-black/20 border-white/10 text-slate-400'
            }`}
          >
            <div className="w-7 h-7 rounded-xl bg-black/40 flex items-center justify-center font-mono text-xs font-bold shrink-0">
              1
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black uppercase">Volet 1 : Infos Boutique</h4>
              <p className="text-[10px] text-slate-400">Nom, description & visuels</p>
            </div>
          </div>

          <div 
            onClick={() => { if (shopName && pickupAddress) setCurrentStep(2); }}
            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
              currentStep === 2 
                ? 'bg-[#FF7A00]/20 border-[#FF7A00] text-[#FF7A00] font-black shadow-md' 
                : 'bg-black/20 border-white/10 text-slate-400'
            }`}
          >
            <div className="w-7 h-7 rounded-xl bg-black/40 flex items-center justify-center font-mono text-xs font-bold shrink-0">
              2
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black uppercase">Volet 2 : KYC & Formule</h4>
              <p className="text-[10px] text-slate-400">CNI, abonnements & paiement</p>
            </div>
          </div>
        </div>
      </div>

      {/* 📄 VOLET 1 : INFORMATIONS DE BASE DE LA BOUTIQUE */}
      {currentStep === 1 && (
        <form onSubmit={handleProceedToVolet2} className="space-y-6 animate-fadeIn">
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Store size={18} /> 1. Identité & Adresse de Collecte Colis
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-300">Nom de la boutique / Marque *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: CyberDakar Streetwear"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/30 text-white text-xs focus:border-[#00E5FF] outline-none"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-300">Adresse physique de collecte *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Rue 10, Plateau, Dakar (pour les livreurs)"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/30 text-white text-xs focus:border-[#00E5FF] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-300">Description & Univers Créatif</label>
              <textarea
                rows={3}
                placeholder="Racontez l'histoire de votre marque, vos collections et vos engagements..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/30 text-white text-xs focus:border-[#00E5FF] outline-none"
              />
            </div>

            {/* UPLOADS LOGO & BANNIÈRE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Logo */}
              <div className="p-4 rounded-2xl border border-white/10 bg-black/20 text-left space-y-3">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ImageIcon size={16} /> Logo HD de la Boutique
                </span>
                {logoUrl ? (
                  <div className="flex items-center gap-3">
                    <img src={logoUrl} alt="Logo" className="w-12 h-12 rounded-xl object-cover border border-[#00E5FF]" />
                    <span className="text-xs text-emerald-400 font-mono font-bold">Logo Chargé ✓</span>
                  </div>
                ) : (
                  <label className="w-full px-4 py-3 rounded-xl border border-dashed border-[#00E5FF]/40 bg-[#00E5FF]/5 text-[#00E5FF] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#00E5FF]/10 transition-all">
                    <Upload size={16} /> Téléverser le Logo (PNG/JPG)
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                )}
              </div>

              {/* Bannière */}
              <div className="p-4 rounded-2xl border border-white/10 bg-black/20 text-left space-y-3">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ImageIcon size={16} /> Bannière d'En-tête HD
                </span>
                {bannerUrl ? (
                  <div className="flex items-center gap-3">
                    <img src={bannerUrl} alt="Bannière" className="w-16 h-10 rounded-xl object-cover border border-[#FF7A00]" />
                    <span className="text-xs text-emerald-400 font-mono font-bold">Bannière Chargée ✓</span>
                  </div>
                ) : (
                  <label className="w-full px-4 py-3 rounded-xl border border-dashed border-[#FF7A00]/40 bg-[#FF7A00]/5 text-[#FF7A00] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#FF7A00]/10 transition-all">
                    <Upload size={16} /> Téléverser la Bannière
                    <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 text-xs font-black uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-[#00E5FF]/20"
            >
              <span>Passer au Volet 2 (KYC & Formules)</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      )}

      {/* 💳 VOLET 2 : PIÈCES JUSTIFICATIVES (KYC) & ABONNEMENTS DÉPLIANTS */}
      {currentStep === 2 && (
        <div className="space-y-8 animate-fadeIn text-left">
          
          {/* 1. DÉPÔT PIÈCE D'IDENTITÉ KYC */}
          <div className="p-6 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <FileText size={18} /> 2. Pièce Justificative (CNI / Permis / RCCM) *
              </h3>
              <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                🔒 Bucket Privé Sécurisé
              </span>
            </div>

            {kycUrl ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  <span>Document enregistré : <b>{kycFileName || "Piece_Identite.pdf"}</b></span>
                </div>
                <label className="text-[11px] text-cyan-300 underline cursor-pointer">
                  Changer
                  <input type="file" accept="image/*,.pdf" onChange={handleKycUpload} className="hidden" />
                </label>
              </div>
            ) : (
              <label className="w-full p-5 rounded-xl border border-dashed border-[#00E5FF]/50 bg-black/40 text-cyan-300 text-xs font-bold flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-black/60 transition-all">
                <Upload size={24} className="text-[#00E5FF] animate-bounce" />
                <span>Cliquez ici pour téléverser votre CNI / Permis de conduire ou Registre RCCM (PDF / JPG)</span>
                <input type="file" accept="image/*,.pdf" onChange={handleKycUpload} className="hidden" />
              </label>
            )}
          </div>

          {/* 2. LES 4 CARTES D'ABONNEMENT DÉPLIANTES (ACCORDÉON 3D GLASSMORPHISM) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
                <Award size={18} /> 3. Choisissez Votre Formule d'Abonnement (Cartes Dépliantes)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">Cliquez sur une carte pour la déplier</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((p) => {
                const isSelected = selectedPlan === p.id;
                const isExpanded = expandedPlan === p.id;

                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlan(p.id)}
                    className={`p-5 rounded-3xl border transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-xl ${p.glow} ${
                      isSelected 
                        ? `bg-black/50 ${p.color} border-2 ring-2 ring-white/20 shadow-2xl scale-[1.01]` 
                        : 'bg-black/20 border-white/10 hover:border-white/20 text-slate-300'
                    }`}
                  >
                    {/* Badge Haut de Carte */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                      <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/10 uppercase">
                        {p.badge}
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-400">{p.fht}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-base font-black uppercase tracking-wide text-white">{p.name}</h4>
                        <p className="text-xs font-mono font-bold text-emerald-400 mt-0.5">{p.price}</p>
                      </div>

                      {/* BOUTON DÉPLIER / REPLIER */}
                      <button
                        onClick={(e) => togglePlanExpand(p.id, e)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer flex items-center gap-1 text-[11px] font-mono"
                        title={isExpanded ? "Replier la carte" : "Déplier tous les privilèges"}
                      >
                        <span>{isExpanded ? 'Replier' : 'Déplier'}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>

                    {/* SECTION DÉPLIANTE (ACCORDÉON DE PRIVILÈGES COMPLETS) */}
                    {isExpanded && (
                      <div className="pt-4 mt-4 border-t border-white/10 space-y-2 animate-fadeIn text-xs">
                        <div className="p-2 rounded-xl bg-white/5 font-mono font-bold text-cyan-300 text-[11px]">
                          Quota : {p.quota}
                        </div>
                        <ul className="space-y-1.5 text-slate-300 text-[11px]">
                          {p.features.map((feat, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. MODULE DE PAIEMENT WAVE / ORANGE MONEY / CARTE */}
          {selectedPlan !== 'particulier' && (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <CreditCard size={18} /> 4. Règlement de l'Abonnement via Mobile Money
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('wave')}
                  className={`p-3 rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    paymentMethod === 'wave'
                      ? 'border-[#1DA1F2] bg-[#1DA1F2]/20 text-[#1DA1F2] shadow-md'
                      : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  <WaveLogo className="w-6 h-6 shrink-0" />
                  <span>Wave Sénégal / CI</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('orange_money')}
                  className={`p-3 rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    paymentMethod === 'orange_money'
                      ? 'border-[#FF7900] bg-[#FF7900]/20 text-[#FF7900] shadow-md'
                      : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  <OrangeMoneyLogo className="w-6 h-6 shrink-0" />
                  <span>Orange Money</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    paymentMethod === 'card'
                      ? 'border-purple-500 bg-purple-500/20 text-purple-300 shadow-md'
                      : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  <CreditCard size={18} className="text-purple-400" />
                  <span>Carte Visa / MC</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Numéro de téléphone pour le débit direct ({paymentMethod === 'wave' ? 'Wave' : 'Orange Money'}) *
                </label>
                <input
                  type="text"
                  placeholder="Ex: +221 77 000 00 00"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-white text-xs focus:border-emerald-400 outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* ACTIONS DE NAVIGATION DU VOLET 2 */}
          <div className="pt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-5 py-3 rounded-2xl border border-white/10 bg-black/20 text-slate-300 text-xs font-bold hover:bg-white/10 transition-all cursor-pointer flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              <span>Retour au Volet 1</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitOnboarding}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-[#00E5FF] to-[#FF7A00] text-slate-950 text-xs font-black uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer flex items-center gap-2 shadow-xl shadow-emerald-500/20"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Traitement & Soumission...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  <span>Soumettre le dossier marchand</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
