'use client';

import { useState } from 'react';
import { Tag, Globe, Heart } from 'lucide-react';
import AiPromoGenerator from './AiPromoGenerator';

type PromoCodeItem = {
  code: string;
  type: 'IA Automatique' | 'Admin Manuel';
  discount: string;
  targetRegion: string;
  isSolidaire: boolean;
  status: 'Actif' | 'Expiré' | 'Sous supervision IA';
};

type PromoEngineHubProps = {
  isDarkMode: boolean;
};

export default function PromoEngineHub({ isDarkMode }: PromoEngineHubProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'ai' | 'admin'>('all');

  const promos: PromoCodeItem[] = [
    { code: 'THERESA2026', type: 'IA Automatique', discount: '-10%', targetRegion: 'Sénégal (Dakar, Thiès)', isSolidaire: true, status: 'Actif' },
    { code: 'CHANIQUE50', type: 'IA Automatique', discount: '-50 FCFA / 5k', targetRegion: 'Congo (Brazzaville, Pointe-Noire)', isSolidaire: true, status: 'Actif' },
    { code: 'PRYCE', type: 'IA Automatique', discount: 'Remise Tendance', targetRegion: 'France (Paris, Lyon)', isSolidaire: false, status: 'Sous supervision IA' },
    { code: 'BLACKFRIDAY2026', type: 'Admin Manuel', discount: '-20% Global', targetRegion: 'Global', isSolidaire: true, status: 'Actif' },
    { code: 'RAMADAN10', type: 'Admin Manuel', discount: '-10% Sélection', targetRegion: 'Sénégal', isSolidaire: false, status: 'Actif' },
  ];

  const filteredPromos = promos.filter(p => {
    if (activeTab === 'ai') return p.type === 'IA Automatique';
    if (activeTab === 'admin') return p.type === 'Admin Manuel';
    return true;
  });

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête du Hub Promo Public */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Tag size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Moteur Promo Avancé & IA Master</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 uppercase">
                IA Master FHT ✓
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Générez votre code promo intelligent et découvrez les offres géolocalisées.
            </p>
          </div>
        </div>

        <div className="flex p-1 rounded-xl bg-black/30 border border-white/10 text-xs font-bold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'all' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Tous ({promos.length})
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'ai' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            IA Market
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'admin' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Campagnes Officielles
          </button>
        </div>
      </div>

      {/* Générateur IA comportemental accessible au public */}
      <AiPromoGenerator isDarkMode={isDarkMode} />

      {/* Liste publique des codes promo actifs & géolocalisés */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Codes Promo Actifs & Géolocalisés</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPromos.map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black font-mono text-[#00E5FF] bg-black/40 px-3 py-1 rounded-xl border border-white/10">
                  {item.code}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                  item.type === 'IA Automatique' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {item.type}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-bold">{item.discount}</span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Globe size={12} /> {item.targetRegion}
                </span>
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                {item.isSolidaire ? (
                  <span className="text-[#FF7A00] flex items-center gap-1 font-bold">
                    <Heart size={12} className="fill-[#FF7A00]" /> Don Solidaire FHT activé
                  </span>
                ) : (
                  <span className="text-slate-500">Standard</span>
                )}
                <span className="text-cyan-300 font-mono">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}