'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Check, ShieldAlert, Award, FileText, ArrowRight, ArrowLeft, Store, Mail, Phone, MapPin, Building } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import VendorPricingCards from './VendorPricingCards';


type VendorFormData = {
  companyName: string;
  shopName: string;
  contactPhone: string;
  contactEmail: string;
  physicalAddress: string;
  description: string;
};

type SubscriptionPlan = 'free' | 'basic' | 'pro' | 'premium' | 'vip';

export default function VendorOnboardingForm({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>('basic');
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Fichiers simulés
  const [idFile, setIdFile] = useState<File | null>(null);
  const [kbisFile, setKbisFile] = useState<File | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<VendorFormData>();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      } else {
        toast.error("Veuillez d'abord vous connecter ou créer un compte client de base.");
        onBack();
      }
    };
    checkUser();
  }, [onBack]);

  const onSubmit = async (data: VendorFormData) => {
    if (!userId) {
      toast.error("Utilisateur non authentifié.");
      return;
    }
    if (!idFile || !kbisFile) {
      toast.error("Veuillez charger tous les documents requis (Pièce d'identité et KBIS).");
      return;
    }

    setLoading(true);
    try {
      // Simuler l'upload des fichiers pour obtenir des URLs de stockage fictives
      const idUrl = `https://supabase.novakorax.storage/kyc/id_${userId}_${idFile.name}`;
      const kbisUrl = `https://supabase.novakorax.storage/kyc/kbis_${userId}_${kbisFile.name}`;

      const { error } = await supabase.from('vendor_applications').insert({
        user_id: userId,
        company_name: data.companyName,
        shop_name: data.shopName,
        contact_phone: data.contactPhone,
        contact_email: data.contactEmail,
        physical_address: data.physicalAddress,
        description: data.description,
        subscription_plan: subscriptionPlan,
        kyc_document_id_url: idUrl,
        kyc_document_kbis_url: kbisUrl,
        status: 'pending'
      });

      if (error) {
        throw new Error(error.message);
      }

      setSubmitted(true);
      toast.success("🚀 Votre dossier de vendeur a été soumis avec succès !");
    } catch (err: any) {
      console.error(err);
      toast.error(`❌ Une erreur est survenue lors de la soumission : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    { id: 'free' as SubscriptionPlan, name: 'Free', price: '0€', desc: 'Idéal pour tester la plateforme sans frais initiaux.' },
    { id: 'basic' as SubscriptionPlan, name: 'Basic', price: '29€/mois', desc: 'Essentiel pour vendre vos premières pièces.' },
    { id: 'pro' as SubscriptionPlan, name: 'Pro', price: '79€/mois', desc: 'Idéal pour les marques de streetwear actives.' },
    { id: 'premium' as SubscriptionPlan, name: 'Premium', price: '149€/mois', desc: 'Pour les boutiques à fort trafic avec support prioritaire.' },
    { id: 'vip' as SubscriptionPlan, name: 'VIP', price: '299€/mois', desc: 'Visibilité maximale et support dédié 24/7.' }
  ];

  if (submitted) {
    return (
      <div className="w-full max-w-xl mx-auto p-6 sm:p-8 rounded-3xl border border-emerald-500/30 bg-[#0A1F44]/90 text-white shadow-2xl text-center space-y-6">
        <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2 animate-bounce">
          <Award size={48} />
        </div>
        <h2 className="text-3xl font-black tracking-wider uppercase text-emerald-400">Dossier Transmis !</h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Merci pour votre confiance. Votre candidature pour devenir vendeur sur **Novakorax** a été enregistrée avec succès.
        </p>
        <div className="p-5 rounded-2xl bg-black/30 border border-white/5 text-left text-xs space-y-2">
          <p className="font-mono text-[#00E5FF] font-bold">⏱️ Statut : EN ATTENTE DE VALIDATION</p>
          <p className="text-slate-400">Notre équipe examine les documents KYC sous un délai maximum de **48 heures**.</p>
          <p className="text-slate-400">Une fois validée, votre boutique sera créée et prête pour vos premiers drops.</p>
        </div>
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
        >
          Retour à l&apos;accueil
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0A1F44]/90 text-white shadow-2xl space-y-6">
      
      {/* En-tête */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Store className="text-[#FF7A00]" size={24} />
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider">
            Devenir Marchand
          </h2>
        </div>
        <span className="text-xs text-slate-400 font-mono">Étape {step} sur 3</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Étape 1 : Informations Boutique */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">1. Informations de l&apos;entreprise & boutique</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Nom légal de l&apos;entreprise
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="STREETWEAR SAS"
                    {...register('companyName', { required: "Ce champ est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Nom commercial de la boutique
                </label>
                <div className="relative">
                  <Store className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Boutique Deluxe"
                    {...register('shopName', { required: "Ce champ est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Téléphone de contact
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="+33 6 12 34 56 78"
                    {...register('contactPhone', { required: "Ce champ est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  E-mail de contact
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="email"
                    placeholder="vendeur@novakorax.com"
                    {...register('contactEmail', { required: "Ce champ est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                Adresse physique du siège
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="10 Rue de la Paix, 75002 Paris"
                  {...register('physicalAddress', { required: "L'adresse est requise" })}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                Description de vos produits / marques
              </label>
              <textarea
                placeholder="Décrivez vos collections, vos drops streetwear exclusifs..."
                rows={3}
                {...register('description')}
                className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white resize-none"
              />
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 hover:bg-[#00c4db] transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                Suivant <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Étape 2 : Plan d'abonnement */}
        {step === 2 && (
          <div className="space-y-4 animate-fadeIn w-full">
            <VendorPricingCards
              selectedPlan={subscriptionPlan as any}
              onSelectPlan={(plan) => setSubscriptionPlan(plan as any)}
              isDarkMode={true}
            />

            <div className="flex justify-between mt-8 border-t border-white/5 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} /> Retour
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 hover:bg-[#00c4db] transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                Suivant <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Étape 3 : Documents KYC */}
        {step === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">3. Documents Justificatifs KYC</h3>
            
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-3 text-amber-400 text-xs">
              <ShieldAlert size={20} className="shrink-0" />
              <p className="leading-relaxed">
                Afin de lutter contre la fraude et de valider votre statut juridique de vendeur indépendant ou d&apos;entreprise, veuillez charger les justificatifs officiels requis.
              </p>
            </div>

            <div className="space-y-4">
              <div className="border border-white/10 rounded-2xl p-4 bg-black/20">
                <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                  Pièce d&apos;identité officielle (Recto/Verso ou Passeport)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="kyc-id-upload"
                />
                <label
                  htmlFor="kyc-id-upload"
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-[#00E5FF] hover:bg-[#00E5FF]/5 transition-all"
                >
                  <FileText className="text-slate-400 mb-2" size={24} />
                  <span className="text-xs text-slate-300 font-semibold">
                    {idFile ? idFile.name : "Cliquez pour charger la pièce d'identité"}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1">Formats acceptés : PDF, PNG, JPG (Max 5Mo)</span>
                </label>
              </div>

              <div className="border border-white/10 rounded-2xl p-4 bg-black/20">
                <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                  Extrait Kbis ou attestation d&apos;immatriculation (- 3 mois)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setKbisFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="kyc-kbis-upload"
                />
                <label
                  htmlFor="kyc-kbis-upload"
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-[#00E5FF] hover:bg-[#00E5FF]/5 transition-all"
                >
                  <FileText className="text-slate-400 mb-2" size={24} />
                  <span className="text-xs text-slate-300 font-semibold">
                    {kbisFile ? kbisFile.name : "Cliquez pour charger le KBIS"}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1">Formats acceptés : PDF, PNG, JPG (Max 5Mo)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} /> Retour
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-white hover:opacity-90 transition-all text-xs font-black uppercase tracking-wider disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                {loading ? "Soumission..." : "Soumettre la candidature"}
              </button>
            </div>
          </div>
        )}

      </form>
    </div>
  );
}
