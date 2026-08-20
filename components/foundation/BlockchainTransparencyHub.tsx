'use client';

import FHTImpactDashboard from '@/components/market/donation/FHTImpactDashboard';

type BlockchainTransparencyHubProps = {
  isDarkMode: boolean;
};

export default function BlockchainTransparencyHub({ isDarkMode }: BlockchainTransparencyHubProps) {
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
          Toutes les contributions sont d'abord enregistrées dans notre <em>Buffer de Dons</em> avant d'être agrégées et scellées cryptographiquement 
          dans des blocs via notre protocole <strong>Merkle Tree Rollup</strong>.
        </p>
      </div>

      {/* Rendu du Tableau de Bord d'Impact Réel et Interactif */}
      <FHTImpactDashboard isDarkMode={isDarkMode} />
    </div>
  );
}