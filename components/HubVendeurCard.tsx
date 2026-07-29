'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, ShieldCheck, Heart, Lock, Unlock, Users } from 'lucide-react';
import VendorSubscriptionPrivileges from '@/components/market/pro/VendorSubscriptionPrivileges';
import VendorFollowersManager from '@/components/market/followers/VendorFollowersManager';

type HubVendeurCardProps = {
  isDarkMode: boolean;
};

export default function HubVendeurCard({ isDarkMode }: HubVendeurCardProps) {
  // Mode bypass admin masqué pour les vendeurs (activable uniquement de manière sécurisée ou par défaut false pour les tests)
  const [adminBypassActive, setAdminBypassActive] = useState<boolean>(false);
  
  // Niveau d'abonnement réel de la boutique du vendeur (Basic par défaut pour tester les restrictions)
  const [vendorTier, setVendorTier] = useState<'basic' | 'pro' | 'premium'>('basic');
  const [selectedSubView, setSelectedSubView] = useState<'dashboard' | 'privileges' | 'catalog' | 'logistics' | 'followers'>('dashboard');

  const hasProAccess = adminBypassActive || vendorTier === 'pro' || vendorTier === 'premium';
  const hasPremiumAccess = adminBypassActive || vendorTier === 'premium';

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête de la Boutique */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Gestion de Boutique & Privilèges</h3>
            </div>
            <p className="text-xs text-slate-400">
              Espace marchand régulé par votre abonnement actuel : <span className="uppercase font-bold text-[#00E5FF]">{vendorTier}</span>
            </p>
          </div>
        </div>

        {/* Indicateur discret de formule active */}
        <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-mono font-bold uppercase tracking-wider text-[#FF7A00]">
          Formule : <span className="text-white uppercase">{vendorTier}</span>
        </div>
      </div>

      {/* Navigation interne enrichie avec l'onglet Abonnés & Campagnes */}
      <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10 gap-1">
        <button onClick={() => setSelectedSubView('dashboard')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'dashboard' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📊 Tableau de Bord</button>
        <button onClick={() => setSelectedSubView('followers')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'followers' ? 'bg-orange-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👥 Abonnés & Campagnes</button>
        <button onClick={() => setSelectedSubView('privileges')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'privileges' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👑 Abonnements & Niveaux</button>
        <button onClick={() => setSelectedSubView('catalog')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'catalog' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛍️ Catalogue & Formulaire</button>
        <button onClick={() => setSelectedSubView('logistics')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'logistics' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🚚 Livreurs & Suivi</button>
      </div>

      {/* Contenu dynamique avec restrictions strictes selon l'abonnement et le nouvel onglet Abonnés */}
      <div className="pt-2">
        {selectedSubView === 'followers' ? (
          <VendorFollowersManager isDarkMode={isDarkMode} />
        ) : selectedSubView === 'privileges' ? (
          <VendorSubscriptionPrivileges 
            isDarkMode={isDarkMode} 
            isAdminBypass={adminBypassActive}
            currentVendorTier={vendorTier}
            onTierChange={(newTier) => {
              setVendorTier(newTier);
              toast.success(`✨ Formule mise à jour : ${newTier.toUpperCase()}`);
            }}
          />
        ) : selectedSubView === 'catalog' ? (
          <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Gestion du Catalogue & Formulaire Produit</h4>
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${vendorTier === 'basic' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                Formule : {vendorTier.toUpperCase()}
              </span>
            </div>

            {vendorTier === 'basic' ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-3 text-amber-200">
                <p className="font-bold flex items-center gap-1.5"><Lock size={14} /> Mode Basic Actif : Formulaire Simplifié</p>
                <p>Catalogue restreint. Champs autorisés : Nom, prix, description simple et image unique.</p>
                <div className="p-3 rounded-lg bg-black/40 border border-amber-500/20 space-y-2">
                  <p className="text-[11px] text-slate-300 font-bold">Formulaire produit (Basic) :</p>
                  <input type="text" placeholder="Nom du produit..." disabled className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-500 cursor-not-allowed" />
                  <input type="number" placeholder="Prix (FCFA)..." disabled className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-500 cursor-not-allowed" />
                  <p className="text-[10px] text-amber-400">🔒 Passez au plan <strong>Pro Business</strong> ou <strong>Premium</strong> pour débloquer les tailles, couleurs et le formulaire complet.</p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2 text-slate-300">
                <p className="font-bold text-[#00E5FF] flex items-center gap-1.5"><Unlock size={14} /> Formulaire Complet Débloqué ({vendorTier.toUpperCase()})</p>
                <p>Gestion des tailles, pointures, couleurs, catégories textiles, options AR/VR et publication directe dans le Fil Social.</p>
              </div>
            )}
          </div>
        ) : selectedSubView === 'logistics' ? (
          <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-emerald-400">Logistique & Livreurs Partenaires</h4>
            {vendorTier === 'basic' ? (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs space-y-2 text-rose-300">
                <p className="font-bold flex items-center gap-1.5"><Lock size={14} /> Accès Restreint (Plan Basic)</p>
                <p>Le suivi avec livreurs partenaires et le tracking GPS en temps réel nécessitent une souscription au plan <strong>Pro Business</strong> ou <strong>Premium</strong>.</p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2 text-slate-300">
                <p className="font-bold text-emerald-400 flex items-center gap-1.5"><Unlock size={14} /> Livreurs Partenaires Connectés</p>
                <p>Suivi en temps réel du stock, des commandes et attribution des courses aux livreurs partenaires.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Chiffre d'Affaires Boutique</p>
                <h4 className="text-2xl font-black font-mono text-[#00E5FF]">2 450 000 FCFA</h4>
                <p className="text-[10px] text-emerald-400 font-bold">{hasPremiumAccess ? 'Prévisions IA ultra-détaillées' : 'Statistiques standard'}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Commandes & Stock</p>
                <h4 className="text-2xl font-black font-mono text-[#FF7A00]">34 En cours</h4>
                <p className="text-[10px] text-slate-300">IA Market synchronisé</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Impact Solidaire (FHT)</p>
                <h4 className="text-2xl font-black font-mono text-purple-300">{hasPremiumAccess ? '120 000 FCFA' : '0 FCFA'}</h4>
                <p className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                  <Heart size={12} className="fill-current" /> {hasPremiumAccess ? 'Micro-don par vente actif (VIP)' : 'Disponible en Premium'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}