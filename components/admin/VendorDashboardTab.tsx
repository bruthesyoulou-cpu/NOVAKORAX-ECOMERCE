'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, TrendingUp, DollarSign, FileText, Sparkles, CheckCircle2, RotateCcw, Package, AlertTriangle } from 'lucide-react';

type VendorDashboardTabProps = {
  isDarkMode: boolean;
};

export default function VendorDashboardTab({ isDarkMode }: VendorDashboardTabProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'stats'>('overview');
  const [isRevoked, setIsRevoked] = useState(false);

  // Action de Rollback Admin : Révoquer un vendeur validé
  const handleAdminRollbackVendor = () => {
    setIsRevoked(true);
    toast.error("Rollback Admin exécuté : Le statut vendeur a été révoqué. Accès au Hub Vendeur suspendu.");
  };

  const handleReactivateVendor = () => {
    setIsRevoked(false);
    toast.success("Compte vendeur réactivé avec succès.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl transition-all duration-300 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
    }`}>
      
      {/* En-tête Tableau de Bord Vendeur */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
              Dashboard Vendeur – Novakorax Hub
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Gestion des produits, commandes, revenus et performances supervisées par l'IA KATH.</p>
          </div>
        </div>

        {/* Bouton de Rollback Admin */}
        <div>
          {isRevoked ? (
            <button
              onClick={handleReactivateVendor}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} /> Réactiver le Vendeur
            </button>
          ) : (
            <button
              onClick={handleAdminRollbackVendor}
              className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-bold hover:bg-red-500/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw size={14} /> [Admin] Rollback Vendeur
            </button>
          )}
        </div>
      </div>

      {isRevoked ? (
        <div className="p-6 rounded-2xl border border-red-500/30 bg-red-950/20 space-y-3 text-center">
          <AlertTriangle size={32} className="text-red-400 mx-auto" />
          <h4 className="text-base font-bold text-white">Accès Vendeur Suspendu (Rollback Actif)</h4>
          <p className="text-xs text-slate-300">Ce compte vendeur a été révoqué par l'administration. Les flux et les cards associées sont verrouillés.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Navigation interne */}
          <div className="flex gap-2 border-b border-white/10 pb-3 flex-wrap">
            {[
              { id: 'overview', label: 'Vue d’ensemble', icon: TrendingUp },
              { id: 'products', label: 'Produits', icon: Package },
              { id: 'orders', label: 'Commandes', icon: FileText },
              { id: 'stats', label: 'Revenus & IA KATH', icon: DollarSign },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_10px_rgba(0,229,255,0.4)]'
                      : 'bg-white/5 hover:bg-white/10 text-slate-400'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contenu des onglets */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Chiffre d’Affaires (Card Paiement)</span>
                <h3 className="text-lg font-bold text-emerald-400 font-mono">2,150.00 €</h3>
                <p className="text-[10px] text-slate-400">+18% par rapport à hier</p>
              </div>
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Commandes Actives</span>
                <h3 className="text-lg font-bold text-[#00E5FF] font-mono">12 Livraisons</h3>
                <p className="text-[10px] text-slate-400">Card Livraison synchronisée</p>
              </div>
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Badge & Gamification KATH</span>
                <h3 className="text-lg font-bold text-[#FF7A00] font-mono">Niveau Or 🌟</h3>
                <p className="text-[10px] text-slate-400">Performance top 5%</p>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-3">
              <div className="flex justify-between items-center">
                <h5 className="text-xs font-bold text-white">Gestion du Catalogue Vendeur</h5>
                <button 
                  onClick={() => toast.success("Article ajouté au catalogue et synchronisé avec la Card Market.")}
                  className="px-3 py-1.5 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold hover:bg-[#00E5FF]/30 cursor-pointer"
                >
                  + Ajouter un produit
                </button>
              </div>
              <p className="text-xs text-slate-400">Vos articles sont affichés en temps réel sur le store Novakorax.</p>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
              <h5 className="text-xs font-bold text-white">Commandes et Expéditions</h5>
              <p className="text-xs text-slate-400">Suivi des adresses et des bordereaux via la Card Livraison.</p>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-3">
              <h5 className="text-xs font-bold text-[#FF7A00] flex items-center gap-1.5">
                <Sparkles size={14} /> Recommandations Stratégiques IA KATH
              </h5>
              <p className="text-xs text-slate-300">
                "Excellente dynamique sur vos produits phares. L'IA KATH vous conseille de lancer une offre flash ce weekend pour accroître votre visibilité globale."
              </p>
            </div>
          )}
        </div>
      )}

    </div>
  );
}