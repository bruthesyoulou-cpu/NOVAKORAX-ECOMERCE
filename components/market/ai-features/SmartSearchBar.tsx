'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Search, ShoppingBag, Heart, Bot, X } from 'lucide-react';

type SearchItem = {
  id: string;
  name: string;
  price: number;
  store: string;
  category: string;
};

type SmartSearchBarProps = {
  isDarkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
  onAddToFavorites?: (item: { name: string }) => void;
};

export default function SmartSearchBar({ isDarkMode, isOpen, onClose, onAddToCart, onAddToFavorites }: SmartSearchBarProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const searchDatabase: SearchItem[] = [
    { id: '1', name: 'Hoodie Oversize Cyberpunk Cyan', price: 95000, store: 'Boutique Officielle NOVAKORAX', category: 'streetwear' },
    { id: '2', name: 'Veste Bomber Urban Pro', price: 65000, store: 'Boutique NOVAKORAX PRO', category: 'streetwear' },
    { id: '3', name: 'Casquette Snapback Novakorax X', price: 25000, store: 'Boutique Officielle NOVAKORAX', category: 'accessoire' },
    { id: '4', name: 'Licence App & Modules Pro', price: 15000, store: 'NOVAKORAX DIGITAL LABS', category: 'tech' }
  ];

  const results = query.trim() === '' ? [] : searchDatabase.filter(item => 
    item.name.toLowerCase().includes(query.toLowerCase()) || 
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl p-6 rounded-3xl bg-[#0B132B] border border-[#00E5FF]/40 shadow-[0_0_30px_rgba(0,229,255,0.2)] space-y-4">
        
        {/* En-tête de la modale */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 text-[#00E5FF] text-xs font-mono font-bold uppercase tracking-wider">
            <Bot size={16} /> Recherche Intelligente IA Active
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Input de recherche avec halo lumineux */}
        <div className="relative flex items-center p-3 rounded-2xl bg-black/60 border border-[#00E5FF]/60 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
          <div className="pl-2 pr-3 text-[#00E5FF]">
            <Search size={22} />
          </div>
          
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un article, un style streetwear, une tech..."
            className="w-full bg-transparent text-sm font-bold text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Résultats dynamiques */}
        {query.trim() !== '' && (
          <div className="space-y-2 max-h-80 overflow-y-auto pt-2">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>Résultats pour "{query}"</span>
              <span className="text-[#00E5FF] font-mono">{results.length} trouvé(s)</span>
            </div>

            {results.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center italic">Aucun article ne correspond à votre recherche...</p>
            ) : (
              results.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[#00E5FF]/40 transition-all">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase">{item.store}</span>
                    <h5 className="text-xs font-black text-white">{item.name}</h5>
                    <p className="text-xs font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (onAddToFavorites) onAddToFavorites({ name: item.name });
                        else toast.success(`❤️ "${item.name}" ajouté aux favoris !`);
                      }}
                      className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-all cursor-pointer"
                    >
                      <Heart size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (onAddToCart) onAddToCart({ name: item.name, price: item.price, storeOrigin: item.store });
                        else toast.success(`✨ "${item.name}" ajouté au Panier IA !`);
                      }}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-[10px] uppercase cursor-pointer shadow-md hover:opacity-95 flex items-center gap-1"
                    >
                      <ShoppingBag size={12} /> Panier
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}