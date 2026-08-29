'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Store, MapPin, Upload, QrCode, CheckCircle2, ShieldCheck, 
  Sparkles, Award, ExternalLink, Download, Image as ImageIcon
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import ShopBusinessCard from '@/components/vendor/ShopBusinessCard';

type ShopProfileManagerProps = {
  isDarkMode: boolean;
};

type SubscriptionPlan = 'Gratuit' | 'Basic' | 'Pro' | 'Collector';

export default function ShopProfileManager({ isDarkMode }: ShopProfileManagerProps) {
  const [loading, setLoading] = useState(false);
  const [shopId, setShopId] = useState<string>('');
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>('Pro');
  const [showBusinessCardModal, setShowBusinessCardModal] = useState(false);

  useEffect(() => {
    fetchShopProfile();
  }, []);

  const fetchShopProfile = async () => {
    setLoading(true);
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
          const s = dbShops[0];
          setShopId(s.id);
          setShopName(s.shop_name || s.name || '');
          setDescription(s.description || '');
          setLogoUrl(s.logo_url || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400');
          setBannerUrl(s.banner_url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200');
          setPickupAddress(s.pickup_address || 'Grand Dakar, Rue 10, Dakar');
          setCurrentPlan((s.subscription_plan as SubscriptionPlan) || 'Pro');
          setLoading(false);
          return;
        }
      }

      // LocalStorage Fallback
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('novakorax_shop_')) {
            try {
              const s = JSON.parse(localStorage.getItem(key) || '{}');
              if (s.id) {
                setShopId(s.id);
                setShopName(s.shop_name || s.name || 'Ma Boutique');
                setDescription(s.description || '');
                setPickupAddress(s.pickup_address || 'Dakar, Sénégal');
                setCurrentPlan((s.subscription_plan as SubscriptionPlan) || 'Pro');
                setLoading(false);
                return;
              }
            } catch (_) {}
          }
        }
      }
    } catch (_) {} finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let activeUser = (await supabase.auth.getUser()).data.user;
      let userId = activeUser?.id || sessionStorage.getItem('novakorax_collab_user_id') || 'usr-default';

      const payload = {
        shop_name: shopName,
        name: shopName,
        description,
        logo_url: logoUrl,
        banner_url: bannerUrl,
        pickup_address: pickupAddress,
        subscription_plan: currentPlan,
        updated_at: new Date().toISOString()
      };

      if (shopId) {
        await supabase.from('shops').update(payload).eq('id', shopId).catch(() => {});
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem(`novakorax_shop_${userId}`, JSON.stringify({ id: shopId, ...payload }));
        window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: payload }));
      }

      toast.success("✨ Profil de la boutique mis à jour avec succès !");
    } catch (err: any) {
      toast.error(`Erreur d'enregistrement : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Formulaire Profil Boutique */}
      <form onSubmit={handleSaveProfile} className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
              <Store size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider">Module 1 : Profil & Identité Marque</h3>
              <p className="text-xs text-slate-400">Personnalisez votre vitrine, votre adresse d&apos;enlèvement et votre formule d&apos;abonnement</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBusinessCardModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-[#00E5FF]/20 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center gap-2 hover:scale-[1.02] transition-all cursor-pointer"
          >
            <QrCode size={16} className="text-[#00E5FF]" /> Carte de Visite Digitale
          </button>
        </div>

        {/* Aperçu Bannière & Logo */}
        <div className="relative rounded-2xl overflow-hidden border border-white/15 h-36 bg-slate-900 group">
          <img src={bannerUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200'} alt="Bannière" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          
          <div className="absolute bottom-3 left-4 flex items-center gap-3">
            <img src={logoUrl || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400'} alt="Logo" className="w-14 h-14 rounded-xl border-2 border-[#00E5FF] object-cover shadow-lg" />
            <div>
              <h4 className="text-base font-black text-white">{shopName || 'Nom de la Marque'}</h4>
              <p className="text-[10px] text-cyan-300 font-mono">Plan Actif : {currentPlan}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase">Nom de la Marque / Boutique *</label>
            <input 
              type="text" 
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Ex: Streetwear Dakar Lab"
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <MapPin size={14} className="text-[#FF7A00]" /> Adresse de Ramassage (Livreurs) *
            </label>
            <input 
              type="text" 
              required
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Ex: Grand Dakar, Rue 10, Immeuble A"
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#FF7A00] outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 uppercase">Description de l&apos;Univers Marque</label>
          <textarea 
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Présentez vos collections, votre vision créative..."
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none resize-none"
          />
        </div>

        {/* URLs et Upload Direct des Médias (Logo & Bannière) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase">Logo de Marque</label>
            <div className="flex gap-2">
              <input 
                type="url" 
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-300 focus:border-[#00E5FF] outline-none"
              />
              <label className="px-3 py-2.5 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-[#00E5FF]/30 transition-all flex-shrink-0">
                <Upload size={14} /> Img
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      toast.loading("Téléversement du logo...");
                      const { uploadToStorage } = await import('@/lib/storage/imageUploadHelper');
                      const res = await uploadToStorage(f, { bucket: 'shop-assets' });
                      toast.dismiss();
                      if (res.url) {
                        setLogoUrl(res.url);
                        toast.success("Logo mis à jour !");
                      }
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase">Bannière d&apos;En-Tête</label>
            <div className="flex gap-2">
              <input 
                type="url" 
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-300 focus:border-[#00E5FF] outline-none"
              />
              <label className="px-3 py-2.5 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/40 text-[#FF7A00] font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-[#FF7A00]/30 transition-all flex-shrink-0">
                <Upload size={14} /> Img
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      toast.loading("Téléversement de la bannière...");
                      const { uploadToStorage } = await import('@/lib/storage/imageUploadHelper');
                      const res = await uploadToStorage(f, { bucket: 'shop-assets' });
                      toast.dismiss();
                      if (res.url) {
                        setBannerUrl(res.url);
                        toast.success("Bannière mise à jour !");
                      }
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Choix des Formules d'Abonnement */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Gestion de votre Formule d&apos;Abonnement :</label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Gratuit', price: '0 FCFA', limit: '5 Articles', desc: 'Découverte sans frais.' },
              { name: 'Basic', price: '10 000 FCFA', limit: '20 Articles', desc: 'Vitrine standard & Quotas étendu.' },
              { name: 'Pro', price: '25 000 FCFA', limit: '50 Articles', desc: 'Vitrine avancée & réseau Livreurs.' },
              { name: 'Collector', price: '50 000 FCFA', limit: 'Illimité', desc: 'Quotas illimités, Livreurs, NFC & Don FHT.' },
            ].map((plan) => (
              <div 
                key={plan.name}
                onClick={() => setCurrentPlan(plan.name as SubscriptionPlan)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${
                  currentPlan === plan.name 
                    ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                {currentPlan === plan.name && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 bg-[#00E5FF] text-slate-950 text-[9px] font-black uppercase rounded-full">Actif</span>
                )}
                <h5 className="text-xs font-black text-white">{plan.name}</h5>
                <p className="text-sm font-mono font-bold text-[#00E5FF]">{plan.price}</p>
                <p className="text-[10px] text-slate-300 font-mono">Quota : {plan.limit}</p>
                <p className="text-[10px] text-slate-400 leading-tight">{plan.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
        >
          {loading ? "Enregistrement en cours..." : "Enregistrer les modifications de la boutique →"}
        </button>
      </form>

      {/* Modale Carte de Visite Digitale */}
      {showBusinessCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full space-y-4">
            <ShopBusinessCard
              shopName={shopName}
              ownerName="Fondateur & Créateur"
              email="contact@novakorax.com"
              phone="+242 06 000 0000"
              website={`https://novakorax.com/market?shop=${shopId}`}
              subscriptionPlan={currentPlan.toLowerCase() as any}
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
