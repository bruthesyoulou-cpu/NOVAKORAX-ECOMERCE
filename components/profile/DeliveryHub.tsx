'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MapPin, Building, Truck, History, Sparkles, ArrowRight, Store, PackageCheck } from 'lucide-react';
import PrimaryAddressTab from '@/components/profile/delivery/PrimaryAddressTab';
import SecondaryAddressesTab from '@/components/profile/delivery/SecondaryAddressesTab';
import DeliveryPreferencesTab from '@/components/profile/delivery/DeliveryPreferencesTab';
import AddressHistoryTab from '@/components/profile/delivery/AddressHistoryTab';
import DeliverySmartAI from '@/components/profile/delivery/DeliverySmartAI';

type DeliveryHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function DeliveryHub({ isDarkMode, onBack, onNavigateToSection }: DeliveryHubProps) {
  const [activeTab, setActiveTab] = useState<'primary' | 'secondary' | 'preferences' | 'history' | 'ai' | 'vendor-logistics'>('primary');

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <MapPin size={28} /> Hub Adresses & Livraison
          </h2>
          <p className="text-xs text-slate-400 mt-1">Gestion centralisée de votre adresse principale, carnets secondaires et préférences logistiques.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-xs px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">Retour</button>
        </div>
      </div>

      {/* Raccordement Logistique Boutique Validée -> Expédition Streetwear */}
      <div className="p-5 rounded-3xl border border-[#00E5FF]/40 bg-gradient-to-r from-[#00E5FF]/10 via-transparent to-transparent flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF]">
            <Store size={22} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">Adresse Entrepôt / Boutique Validée</h4>
            <p className="text-xs text-slate-300">Novakorax Streetwear Paris • Synchronisé avec la logistique d'expédition.</p>
          </div>
        </div>
        <button
          onClick={() => toast.success("Adresse de la boutique appliquée comme point de départ des expéditions.")}
          className="px-4 py-2 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold hover:bg-[#00E5FF]/30 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <PackageCheck size={14} /> Utiliser pour mes envois
        </button>
      </div>

      {/* Navigation par onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'primary', label: 'Adresse Principale', icon: MapPin },
          { id: 'secondary', label: 'Adresses Secondaires', icon: Building },
          { id: 'preferences', label: 'Préférences & Modes', icon: Truck },
          { id: 'history', label: 'Historique des Adresses', icon: History },
          { id: 'ai', label: 'IA KATH & Analyses', icon: Sparkles },
          { id: 'vendor-logistics', label: 'Logistique Boutique', icon: Store },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Affichage conditionnel des sous-onglets */}
      <div className="space-y-6">
        {activeTab === 'primary' && <PrimaryAddressTab isDarkMode={isDarkMode} />}
        {activeTab === 'secondary' && <SecondaryAddressesTab isDarkMode={isDarkMode} />}
        {activeTab === 'preferences' && <DeliveryPreferencesTab isDarkMode={isDarkMode} />}
        {activeTab === 'history' && <AddressHistoryTab isDarkMode={isDarkMode} />}
        {activeTab === 'ai' && <DeliverySmartAI isDarkMode={isDarkMode} />}
        {activeTab === 'vendor-logistics' && (
          <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">Expéditions de la Boutique Streetwear</h3>
            <p className="text-xs text-slate-300">
              Les commandes passées sur le store Novakorax utilisent automatiquement l'adresse validée par l'IA Master pour générer les bordereaux de livraison.
            </p>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-white">Point de ramassage : Paris Centre</h4>
                <p className="text-[10px] text-slate-400">Statut : Connecté au réseau logistique international</p>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Opérationnel 🚀
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Liens transversaux vers les cartes reliées (Paiement, Historique, Support) */}
      <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3">
        {onNavigateToSection && (
          <>
            <button
              onClick={() => {
                onNavigateToSection(4);
                toast.info("Redirection vers Paiement & Fidélité...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Voir les Paiements associés</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(3);
                toast.info("Redirection vers le Hub Historique...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📜 Voir l'Historique global</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(5);
                toast.info("Redirection vers le Support...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🛟 Gérer un litige de livraison</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}