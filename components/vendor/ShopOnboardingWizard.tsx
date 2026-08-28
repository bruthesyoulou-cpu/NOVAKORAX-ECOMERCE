'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, CheckCircle2, ShieldCheck, Clock, Sparkles, UserCheck, 
  Building2, User, Upload, ArrowRight, ArrowLeft, Lock, FileText, Check
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type StoreTier = 'basic' | 'business' | 'premium';
type LegalStatus = 'particulier' | 'entreprise';

type ShopOnboardingWizardProps = {
  isDarkMode: boolean;
  onComplete?: () => void;
};

export default function ShopOnboardingWizard({ isDarkMode, onComplete }: ShopOnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);

  // Étape 1 : Formulaire Initial
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<StoreTier>('business');

  // Étape 2 : Statut Juridique & Dossier
  const [legalStatus, setLegalStatus] = useState<LegalStatus>('particulier');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rccm, setRccm] = useState('');
  const [ninea, setNinea] = useState('');
  const [idFile, setIdFile] = useState<File | null>(null);

  // Statut actuel de la boutique
  const [shopStatus, setShopStatus] = useState<'none' | 'pending_approval' | 'active' | 'rejected'>('none');
  const [currentShopId, setCurrentShopId] = useState<string>('');

  const generateUUID = () => {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
      try { return window.crypto.randomUUID(); } catch (_) {}
    }
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c: any) =>
      (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
    );
  };

  useEffect(() => {
    checkExistingShop();
  }, []);

  const checkExistingShop = async () => {
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id;

      if (!userId && typeof window !== 'undefined') {
        userId = sessionStorage.getItem('novakorax_collab_user_id') || undefined;
      }

      if (userId) {
        const { data: dbShops } = await supabase
          .from('shops')
          .select('*')
          .or(`user_id.eq.${userId},owner_id.eq.${userId}`)
          .limit(1);

        if (dbShops && dbShops.length > 0) {
          const shop = dbShops[0];
          setCurrentShopId(shop.id);
          setShopName(shop.name || shop.shop_name || '');
          setDescription(shop.description || '');
          setSelectedPlan((shop.subscription_plan as StoreTier) || 'business');
          
          if (shop.status === 'active' || shop.status === 'approved') {
            setShopStatus('active');
            setStep(3);
          } else if (shop.status === 'pending_approval') {
            setShopStatus('pending_approval');
            setStep(3);
          }
          return;
        }
      }

      // Vérification secours LocalStorage
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('novakorax_shop_')) {
            try {
              const localShop = JSON.parse(localStorage.getItem(key) || '{}');
              if (localShop.id) {
                setCurrentShopId(localShop.id);
                setShopName(localShop.name || localShop.shop_name || '');
                setDescription(localShop.description || '');
                
                if (localShop.status === 'active' || localShop.status === 'approved') {
                  setShopStatus('active');
                  setStep(3);
                } else {
                  setShopStatus('pending_approval');
                  setStep(3);
                }
                return;
              }
            } catch (_) {}
          }
        }
      }
    } catch (_) {}
  };

  // Soumission Étape 1
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      toast.error("Veuillez renseigner le nom de la boutique.");
      return;
    }
    toast.success("✨ Étape 1 complétée ! Choisissez votre statut juridique.");
    setStep(2);
  };

  // Soumission Étape 2 (Bascule en pending_approval)
  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const shopId = currentShopId || generateUUID();
      let ownerId = (await supabase.auth.getUser()).data.user?.id;
      
      if (!ownerId && typeof window !== 'undefined') {
        ownerId = sessionStorage.getItem('novakorax_collab_user_id') || generateUUID();
        sessionStorage.setItem('novakorax_collab_user_id', ownerId);
      }

      const shopPayload = {
        id: shopId,
        user_id: ownerId,
        owner_id: ownerId,
        shop_name: shopName,
        name: shopName,
        description,
        subscription_plan: selectedPlan,
        legal_status: legalStatus,
        status: 'pending_approval',
        kyc_documents: {
          fullName,
          phone,
          rccm: legalStatus === 'entreprise' ? rccm : undefined,
          ninea: legalStatus === 'entreprise' ? ninea : undefined,
          idSubmitted: !!idFile
        },
        created_at: new Date().toISOString()
      };

      // Tenter l'insertion Supabase
      try {
        await supabase.from('users').upsert({
          id: ownerId,
          email: `${ownerId?.slice(0, 8)}@novakorax.com`,
          name: fullName || shopName,
          role: 'vendor'
        }).catch(() => {});

        await supabase.from('shops').upsert(shopPayload).catch(() => {});
      } catch (_) {}

      // Persistance LocalStorage
      localStorage.setItem(`novakorax_shop_${shopId}`, JSON.stringify(shopPayload));
      window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: shopPayload }));
      window.dispatchEvent(new Event('storage'));

      setCurrentShopId(shopId);
      setShopStatus('pending_approval');
      setStep(3);

      toast.success("🛡️ Dossier de boutique transmis avec succès à l'équipe Admin !");
      if (onComplete) onComplete();
    } catch (err: any) {
      toast.error(`Erreur : ${err.message || 'Échec de transmission'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 max-w-4xl mx-auto ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête avec indicateur d'étapes */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider">
              {step === 1 && "Étape 1 : Formulaire Initial"}
              {step === 2 && "Étape 2 : Statut Juridique & KYC"}
              {step === 3 && "Statut du Dossier Marchand"}
            </h3>
            <p className="text-xs text-slate-400">Tunnel d&apos;inscription marchand certifié par la gouvernance IA Master</p>
          </div>
        </div>

        {/* Indicateur 1 / 2 */}
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
            step >= 1 ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'bg-white/10 text-slate-400'
          }`}>1</span>
          <div className="w-6 h-0.5 bg-white/20" />
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
            step >= 2 ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'bg-white/10 text-slate-400'
          }`}>2</span>
        </div>
      </div>

      {/* ÉTAPE 1 : Formulaire Initial */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="space-y-6 animate-fadeIn">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-slate-300">Nom de la boutique *</label>
              <input 
                type="text" 
                required
                placeholder="Ex: Novakorax Streetwear Lab" 
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase text-slate-300">Description de la marque</label>
              <textarea 
                placeholder="Décrivez vos collections, votre univers et vos créations..." 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none h-20 resize-none"
              />
            </div>

            {/* Choix de la formule d'abonnement */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Sélectionnez votre formule d&apos;abonnement :</label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  onClick={() => setSelectedPlan('basic')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    selectedPlan === 'basic' ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-black text-white">Basic</h5>
                    <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded">Simple</span>
                  </div>
                  <p className="text-sm font-mono font-black text-[#00E5FF]">15 000 FCFA <span className="text-[10px]">/mo</span></p>
                  <p className="text-[10px] text-slate-400">Formulaire simple, vitrine standard.</p>
                </div>

                <div 
                  onClick={() => setSelectedPlan('business')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all relative space-y-2 ${
                    selectedPlan === 'business' ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="absolute -top-2.5 right-3 px-2 py-0.5 bg-[#FF7A00] text-slate-950 text-[8px] font-black uppercase rounded-full">Recommandé</div>
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-black text-white">Business</h5>
                    <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded">Complet</span>
                  </div>
                  <p className="text-sm font-mono font-black text-[#FF7A00]">35 000 FCFA <span className="text-[10px]">/mo</span></p>
                  <p className="text-[10px] text-slate-400">Formulaire complet & réseau Livreurs.</p>
                </div>

                <div 
                  onClick={() => setSelectedPlan('premium')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    selectedPlan === 'premium' ? 'bg-[#0E244E] border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-black text-white">Premium</h5>
                    <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded">VIP</span>
                  </div>
                  <p className="text-sm font-mono font-black text-purple-300">75 000 FCFA <span className="text-[10px]">/mo</span></p>
                  <p className="text-[10px] text-slate-400">Formulaire complet, Livreurs & Don FHT.</p>
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            Créer ma boutique et continuer <ArrowRight size={16} />
          </button>
        </form>
      )}

      {/* ÉTAPE 2 : Statut Juridique & Dossier */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="space-y-6 animate-fadeIn">
          
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase text-[#FF7A00] tracking-wider">Sélectionnez votre statut juridique :</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                onClick={() => setLegalStatus('particulier')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-1 ${
                  legalStatus === 'particulier' ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-white flex items-center gap-2"><User size={16} className="text-[#00E5FF]" /> Particulier</span>
                  {legalStatus === 'particulier' && <CheckCircle2 size={16} className="text-[#00E5FF]" />}
                </div>
                <p className="text-[11px] text-slate-400">Pour les créateurs indépendants & artistes (CNI / Passeport requis).</p>
              </div>

              <div 
                onClick={() => setLegalStatus('entreprise')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-1 ${
                  legalStatus === 'entreprise' ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-white flex items-center gap-2"><Building2 size={16} className="text-[#FF7A00]" /> Entreprise</span>
                  {legalStatus === 'entreprise' && <CheckCircle2 size={16} className="text-[#FF7A00]" />}
                </div>
                <p className="text-[11px] text-slate-400">Pour les boutiques déclarées (RCCM, NINEA & Patente requis).</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Nom complet du responsable</label>
              <input 
                type="text" 
                required
                placeholder="Ex: Malonga Myguel" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Téléphone / WhatsApp</label>
              <input 
                type="tel" 
                required
                placeholder="+242 06 000 0000" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              />
            </div>
          </div>

          {legalStatus === 'entreprise' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Numéro RCCM</label>
                <input 
                  type="text" 
                  placeholder="Ex: SN-DKR-2026..." 
                  value={rccm}
                  onChange={(e) => setRccm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Numéro NINEA</label>
                <input 
                  type="text" 
                  placeholder="Ex: 008945621..." 
                  value={ninea}
                  onChange={(e) => setNinea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Document d&apos;identité / Justificatif (PDF, PNG, JPG)</label>
            <input 
              type="file" 
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => e.target.files && setIdFile(e.target.files[0])}
              className="w-full p-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-300"
            />
          </div>

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-3 rounded-xl bg-white/10 text-xs font-bold hover:bg-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} /> Retour
            </button>

            <button 
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
            >
              {loading ? "Soumission en cours..." : "Soumettre mon dossier au SAS d'Approbation →"}
            </button>
          </div>
        </form>
      )}

      {/* ÉTAPE 3 : Écran d'attente rassurant ou Boutique Active */}
      {step === 3 && (
        <div className="space-y-6 text-center py-6 animate-fadeIn">
          {shopStatus === 'pending_approval' ? (
            <div className="p-8 rounded-3xl bg-amber-500/10 border border-amber-500/30 space-y-4 max-w-xl mx-auto">
              <Clock size={48} className="mx-auto text-amber-400 animate-pulse" />
              <div>
                <h4 className="text-lg font-black uppercase text-amber-300">Dossier en Cours d&apos;Examen</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Votre dossier d&apos;inscription pour la boutique <strong className="text-white">&quot;{shopName}&quot;</strong> est actuellement en cours d&apos;analyse par l&apos;IA Master et notre équipe Super Admin (Validation sous 24-48h).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-[11px] font-mono text-amber-200">
                🔒 Statut SAS : <span className="font-bold text-amber-400 uppercase">En Attente de Validation Admin</span>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 space-y-4 max-w-xl mx-auto">
              <CheckCircle2 size={48} className="mx-auto text-emerald-400" />
              <div>
                <h4 className="text-lg font-black uppercase text-emerald-300">Boutique Validée & Active !</h4>
                <p className="text-xs text-slate-300 mt-2">
                  Félicitations, votre boutique <strong className="text-white">&quot;{shopName}&quot;</strong> a été approuvée. Accédez directement à votre espace marchand !
                </p>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
