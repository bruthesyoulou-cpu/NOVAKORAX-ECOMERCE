'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Store, ArrowRight, CornerDownLeft, AlertCircle } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type SearchedShop = {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  subscription_plan: 'free' | 'pro' | 'vip';
  status: string;
};

// =========================================================================
// 🪝 HOOK PERSO DE RECHERCHE DE BOUTIQUE AVEC DEBOUNCE (300ms)
// =========================================================================
export function useShopSearch(query: string) {
  const [results, setResults] = useState<SearchedShop[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const delayDebounce = setTimeout(async () => {
      try {
        const cleanQuery = query.trim();
        // Requête PostgreSQL optimisée en insensibilité à la casse (ilike)
        const { data, error: sbError } = await supabase
          .from('shops')
          .select('id, name, description, logo_url, subscription_plan, status')
          .or(`name.ilike.%${cleanQuery}%,description.ilike.%${cleanQuery}%`)
          .eq('status', 'active')
          .limit(6);

        if (sbError) throw sbError;
        setResults(data || []);
      } catch (err: any) {
        console.error("Erreur durant la recherche Supabase:", err);
        setError(err.message || "Une erreur est survenue.");
      } finally {
        setIsLoading(false);
      }
    }, 300); // 300ms Debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return { results, isLoading, error };
}

// =========================================================================
// 🔍 COMPOSANT PRINCIPAL DE BARRE DE RECHERCHE AVEC PALETTE DE COMMANDES
// =========================================================================
type SearchMarketBarProps = {
  isDarkMode: boolean;
  onSelectShop: (shopId: string) => void;
};

export default function SearchMarketBar({ isDarkMode, onSelectShop }: SearchMarketBarProps) {
  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { results, isLoading, error } = useShopSearch(query);

  // Fermer la liste si clic en dehors
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Gestion de l'accessibilité et de la navigation au clavier
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < results.length) {
        selectItem(results[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const selectItem = (shop: SearchedShop) => {
    onSelectShop(shop.id);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg mx-auto z-30">
      
      {/* Barre de Recherche Flottante et Translucide (Backdrop blur) */}
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-300 shadow-lg ${
        isDarkMode 
          ? 'bg-black/60 border-white/10 text-white focus-within:border-[#00E5FF] focus-within:shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
          : 'bg-white/80 border-slate-200 text-slate-800 focus-within:border-[#FF7A00] focus-within:shadow-[0_0_15px_rgba(255,122,0,0.15)]'
      } backdrop-blur-xl`}>
        
        <Search className={`w-5 h-5 shrink-0 ${isDarkMode ? 'text-[#00E5FF]' : 'text-[#FF7A00]'}`} />
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Rechercher une boutique (Officielle, Pro, Créateur)..."
          className="w-full bg-transparent border-none outline-none text-xs font-medium placeholder-slate-400"
        />

        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />}
      </div>

      {/* Palette de Commandes Déroulante des Résultats */}
      {isOpen && query.trim() && (
        <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border p-2 shadow-2xl backdrop-blur-2xl ${
          isDarkMode ? 'bg-[#0E244E]/95 border-white/10 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
        } overflow-hidden max-h-80 overflow-y-auto animate-scaleIn`}>
          
          {/* ÉTAT CHARGEMENT / SKELETON */}
          {isLoading && results.length === 0 && (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-white/5 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3 bg-white/10 rounded w-1/3" />
                    <div className="h-2 bg-white/5 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ÉTAT ERREUR */}
          {error && (
            <div className="p-4 flex items-center gap-3 text-xs text-rose-400">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Erreur : {error}</span>
            </div>
          )}

          {/* ÉTAT AUCUN RÉSULTAT */}
          {!isLoading && !error && results.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-400 font-mono">
              Aucune boutique trouvée pour "{query}"
            </div>
          )}

          {/* LISTE DES RÉSULTATS */}
          {!error && results.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-slate-400 border-b border-white/5">
                Boutiques trouvées ({results.length})
              </div>

              {results.map((shop, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={shop.id}
                    onClick={() => selectItem(shop)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/10 border border-[#00E5FF]/30' 
                        : 'border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-9 h-9 rounded-xl border border-white/10 bg-black overflow-hidden shrink-0 flex items-center justify-center">
                        {shop.logo_url ? (
                          <img src={shop.logo_url} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <Store className="w-5 h-5 text-[#00E5FF]" />
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold truncate">{shop.name}</p>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase border ${
                            shop.subscription_plan === 'vip' 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                              : shop.subscription_plan === 'pro'
                              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                              : 'bg-white/10 text-slate-400 border-white/10'
                          }`}>
                            {shop.subscription_plan}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate max-w-[250px]">{shop.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive && (
                        <span className="text-[9px] text-[#00E5FF] font-mono flex items-center gap-1">
                          Sélectionner <CornerDownLeft size={10} />
                        </span>
                      )}
                      <ArrowRight size={14} className={isActive ? 'text-[#FF7A00]' : 'text-slate-500'} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
