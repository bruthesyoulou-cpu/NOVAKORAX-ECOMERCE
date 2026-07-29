'use client';

import { useState } from 'react';
import { Heart, FileText, Trophy, Sparkles, ShieldCheck } from 'lucide-react';

// Imports des trois modules de la passerelle Don / Market
import SmartCartDonationIntegration from './SmartCartDonationIntegration';
import TransparentInvoice from './TransparentInvoice';
import DonorLeaderboard from './DonorLeaderboard';

type DonationHubProps = {
  isDarkMode: boolean;
};

export default function DonationHub({ isDarkMode }: DonationHubProps) {
  const [activeTab, setActiveTab] = useState<'cart' | 'invoice' | 'leaderboard'>('cart');

  // Données de test/simulation pour l'écosystème
  const [cartTotal, setCartTotal] = useState<number>(12500); // Déclenche le don automatique (> 10k)
  const [manualDonation, setManualDonation] = useState<number>(1000);

  const tabs = [
    { id: 'cart', label: 'Panier IA & Dons', icon: Heart, desc: 'Règles & dons manuels' },
    { id: 'invoice', label: 'Facture Transparente', icon: FileText, desc: 'Journalisation officielle' },
    { id: 'leaderboard', label: 'Classement & Fidélité', icon: Trophy, desc: 'Badges & conversion points' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16 text-white">
      
      {/* En-tête du Hub Passerelle Don / Market */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Heart size={30} className="fill-[#00E5FF]/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black uppercase tracking-wider">Passerelle Market ⇄ Fondation HT</h2>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase">
                IA Master Supervisée ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Automatisation des micro-dons, factures transparentes et gouvernance solidaire unifiée.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation par Onglets du Hub Don */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                isActive
                  ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)] scale-[1.02]'
                  : 'bg-black/80 border-white/10 hover:border-white/30 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon size={20} className={isActive ? 'text-[#00E5FF]' : 'text-slate-400'} />
                {isActive && <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse" />}
              </div>
              <div className="space-y-0.5">
                <h5 className="text-xs font-black text-white leading-snug">{tab.label}</h5>
                <p className="text-[10px] text-slate-400 truncate">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Affichage Dynamique selon l'onglet actif */}
      <div className="pt-2">
        {activeTab === 'cart' && (
          <SmartCartDonationIntegration 
            isDarkMode={isDarkMode} 
            cartTotal={cartTotal} 
            onAddDonation={(amt) => setManualDonation(amt)} 
          />
        )}
        
        {activeTab === 'invoice' && (
          <TransparentInvoice 
            isDarkMode={isDarkMode}
            buyerName="Malonga Youlou"
            items={[
              { name: 'Hoodie Streetwear Novakorax V2', price: 12000, quantity: 1 }
            ]}
            subtotal={12000}
            automaticDonation={cartTotal >= 10000 ? 100 : 0}
            manualDonation={manualDonation}
            vendorCommission={0}
          />
        )}

        {activeTab === 'leaderboard' && (
          <DonorLeaderboard isDarkMode={isDarkMode} />
        )}
      </div>

    </div>
  );
}