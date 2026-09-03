'use client';

import { ShieldCheck, Lock, Activity, ArrowRight, ExternalLink, Box, Heart } from 'lucide-react';
import FHTImpactDashboard from '@/components/market/donation/FHTImpactDashboard';

type BlockchainTransparencyHubProps = {
  isDarkMode: boolean;
  data?: any;
};

export default function BlockchainTransparencyHub({ isDarkMode, data }: BlockchainTransparencyHubProps) {
  return (
    <div className="space-y-6">
      {/* En-tête Contextuel de Traçabilité */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-[#0A1F44] border-[#00E5FF]/30 text-white'
      }`}>
        <h2 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          ⛓️ Traçabilité Blockchain & Audits Solidaires
        </h2>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">
          Bienvenue dans l'espace de transparence de la <strong>Heaven Terrence Foundation (FHT)</strong>. 
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/10 border border-[#00E5FF]/20 text-[#00E5FF] flex items-center gap-1.5">
              <Box size={12} /> HASH: 0x8F2...9A4
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#FF7A00]/10 border border-[#FF7A00]/20 text-[#FF7A00] flex items-center gap-1.5">
              <Heart size={12} /> Règle des 2% FHT Active
            </span>
          </div>
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-black/40 border border-[#FF7A00]/20 flex items-start gap-3">
        <Heart size={20} className="text-[#FF7A00] mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-black text-white">Le Don 2% Universel</h4>
          <p className="text-[11px] text-slate-300 mt-1">
            Sur chaque commande passée sur le Market, 2% du montant net est automatiquement prélevé et reversé au fonds de la Fondation FHT. Vous pouvez suivre l'impact de vos achats en direct sur ce registre inaltérable.
          </p>
        </div>
      </div>

      {/* Intégration du Dashboard d'Impact avec l'Arbre de Merkle */}
      <FHTImpactDashboard isDarkMode={isDarkMode} />
    </div>
  );
}