'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Search, Bot, Sparkles, Mic, Filter, ArrowRight, Tag } from 'lucide-react';

type MarketSearchAIProps = {
  isDarkMode: boolean;
  onSearchQuery?: (query: string) => void;
};

export default function MarketSearchAI({ isDarkMode, onSearchQuery }: MarketSearchAIProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'physical' | 'digital' | 'pro'>('all');
  const [isListening, setIsListening] = useState<boolean>(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (onSearchQuery) onSearchQuery(val);
  };

  const handleVoiceSearch = () => {
    setIsListening(true);
    toast.info("🎤 Écoute vocale IA Master active... Parlez maintenant.");
    setTimeout(() => {
      setIsListening(false);
      setSearchTerm("Hoodie Cyberpunk Cyan");
      toast.success("✨ Recherche vocale transcrite par IA : 'Hoodie Cyberpunk Cyan'");
    }, 2500);
  };

  return (
    <div className={`p-4 md:p-6 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-4 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête de la recherche IA */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Search size={18} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white">Recherche Intelligente Market</h4>
            <p className="text-[10px] text-slate-400">Boostée par l'IA Master Heaven Terrence</p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-[9px] font-mono bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-1">
          <Bot size={12} className="animate-spin-slow" /> IA Prête
        </span>
      </div>

      {/* Barre de saisie et bouton vocal */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher un hoodie, une application, un vendeur pro..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-white/10 bg-black/40 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] outline-none font-medium transition-all"
          />
        </div>

        <button
          onClick={handleVoiceSearch}
          className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-center ${
            isListening 
              ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse' 
              : 'bg-white/10 border-white/10 hover:bg-white/20 text-[#00E5FF]'
          }`}
          title="Recherche vocale assistée par IA"
        >
          <Mic size={18} />
        </button>
      </div>

      {/* Filtres rapides suggérés par l'IA */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Filtres IA :</span>
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
              selectedFilter === 'all' ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_10px_rgba(0,229,255,0.4)]' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setSelectedFilter('physical')}
            className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
              selectedFilter === 'physical' ? 'bg-[#FF7A00] text-slate-950 shadow-[0_0_10px_rgba(255,122,0,0.4)]' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Physiques (Textile)
          </button>
          <button
            onClick={() => setSelectedFilter('digital')}
            className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
              selectedFilter === 'digital' ? 'bg-purple-500 text-slate-950 shadow-[0_0_10px_rgba(168,85,247,0.4)]' : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Digitaux (Apps)
          </button>
        </div>

        <span className="text-[10px] text-slate-400 italic">
          Suggestions automatiques selon vos recherches récentes
        </span>
      </div>

    </div>
  );
}