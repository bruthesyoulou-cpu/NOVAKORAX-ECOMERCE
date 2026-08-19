'use client';

import { useState, useEffect } from 'react';
import { X, Mail, Phone, MapPin, ShieldCheck, Calendar, Globe, Award, Loader2 } from 'lucide-react';
import { fetchShopDetails } from '@/app/actions/shops';

type ShopInfoModalProps = {
  shopId: string;
  isOpen: boolean;
  onClose: () => void;
};

export default function ShopInfoModal({ shopId, isOpen, onClose }: ShopInfoModalProps) {
  const [shop, setShop] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !shopId) return;

    const loadDetails = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchShopDetails(shopId);
        if (res.success) {
          setShop(res.shop);
        } else {
          // Fallback avec données factices si absent en base de données pour démo
          loadMockShop();
        }
      } catch (err) {
        loadMockShop();
      } finally {
        setIsLoading(false);
      }
    };

    loadDetails();
  }, [shopId, isOpen]);

  const loadMockShop = () => {
    setShop({
      name: 'Novakorax Official Flagship',
      description: 'L’avant-garde du streetwear urbain et technologique. Créations exclusives en édition limitée, traçabilité certifiée sur la blockchain Heaven Terrence et reversement solidaire régulier.',
      contact_email: 'flagship@novakorax.com',
      phone: '+221 77 123 45 67',
      physical_address: '14 Boulevard de la République, Dakar, Sénégal',
      logo_url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=150&q=80',
      banner_url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
      subscription_plan: 'vip',
      status: 'active',
      created_at: new Date().toISOString()
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300"
      />

      {/* Modal Card Content */}
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#00E5FF]/30 bg-[#0E244E] text-white shadow-[0_0_50px_rgba(0,229,255,0.2)] animate-scaleIn z-10 max-h-[90vh] flex flex-col">
        
        {/* BOUTON FERMER */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 text-slate-300 hover:text-white transition-all cursor-pointer border border-white/10"
        >
          <X size={16} />
        </button>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-10 h-10 text-[#00E5FF] animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Chargement du profil boutique...</p>
          </div>
        ) : shop ? (
          <div className="overflow-y-auto flex-1">
            
            {/* BANNIÈRE DE BOUTIQUE */}
            <div className="relative h-44 bg-slate-800 overflow-hidden">
              <img 
                src={shop.banner_url || 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80'} 
                alt="Banner" 
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E244E] to-transparent" />
            </div>

            {/* LOGO ET IDENTITÉ */}
            <div className="px-6 relative -mt-16 flex items-end gap-4 border-b border-white/5 pb-5">
              <div className="w-24 h-24 rounded-2xl border-2 border-[#00E5FF] bg-black overflow-hidden shadow-2xl relative z-10 shrink-0">
                <img 
                  src={shop.logo_url || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=150&q=80'} 
                  alt="Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="pb-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black uppercase tracking-wider text-white">{shop.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase border ${
                    shop.subscription_plan === 'vip' 
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                      : shop.subscription_plan === 'pro'
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                      : 'bg-white/10 text-slate-400 border-white/10'
                  }`}>
                    {shop.subscription_plan}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#00E5FF] font-mono">
                  <ShieldCheck size={14} /> Boutique Certifiée Novakorax
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00]">Présentation de l'activité</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {shop.description || "Aucune description de l'activité n'a encore été rédigée pour cette boutique partenaire."}
                </p>
              </div>

              {/* COORDONNÉES DE CONTACT */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00]">Informations Professionnelles</h4>
                
                <div className="grid grid-cols-1 gap-2.5 text-xs">
                  {shop.contact_email && (
                    <div className="flex items-center gap-3 text-slate-300">
                      <Mail size={16} className="text-[#00E5FF] shrink-0" />
                      <span>{shop.contact_email}</span>
                    </div>
                  )}

                  {shop.phone && (
                    <div className="flex items-center gap-3 text-slate-300">
                      <Phone size={16} className="text-[#00E5FF] shrink-0" />
                      <span>{shop.phone}</span>
                    </div>
                  )}

                  {shop.physical_address && (
                    <div className="flex items-center gap-3 text-slate-300">
                      <MapPin size={16} className="text-[#00E5FF] shrink-0" />
                      <span>{shop.physical_address}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-slate-400 text-[11px] font-mono">
                    <Calendar size={16} className="text-slate-500 shrink-0" />
                    <span>Partenaire depuis le : {new Date(shop.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="py-20 text-center text-xs text-rose-400">
            Impossible de charger les informations de cette boutique.
          </div>
        )}

      </div>
    </div>
  );
}
