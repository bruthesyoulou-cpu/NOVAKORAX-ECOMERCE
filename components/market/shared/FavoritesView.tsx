'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, Trash2, ShoppingBag, Bot, Sparkles } from 'lucide-react';

type FavoriteItem = {
  id: string;
  name: string;
  price: number;
  storeName: string;
  imageBg: string;
};

type FavoritesViewProps = {
  isDarkMode: boolean;
};

export default function FavoritesView({ isDarkMode }: FavoritesViewProps) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([
    {
      id: 'fav-1',
      name: 'Hoodie Oversize Cyberpunk Cyan (480GSM)',
      price: 95000,
      storeName: 'Boutique Officielle Novakorax',
      imageBg: 'from-cyan-950 to-slate-900 text-cyan-400'
    },
    {
      id: 'fav-2',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      storeName: 'Dakar Streetwear Lab (Pro)',
      imageBg: 'from-orange-950 to-slate-900 text-orange-400'
    }
  ]);

  const removeFavorite = (id: string) => {
    setFavorites(favorites.filter(item => item.id !== id));
    toast.info("Article retiré de vos favoris.");
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <Heart size={24} fill="currentColor" />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">
              Mes Favoris & Suggestions IA Market ({favorites.length})
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Capacité de stockage +50 articles synchronisée
            </p>
          </div>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Heart size={48} className="mx-auto text-slate-500 opacity-50" />
          <p className="text-sm font-bold text-slate-400">Votre liste de favoris est vide.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {favorites.map((item) => (
            <div key={item.id} className="p-4 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl space-y-3 flex flex-col justify-between">
              <div className={`h-36 rounded-2xl bg-gradient-to-br ${item.imageBg} flex items-center justify-center p-4 relative`}>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-white/10 text-white backdrop-blur-md">
                  {item.price.toLocaleString()} FCFA
                </span>
                <Heart size={32} className="text-rose-400 opacity-80" fill="currentColor" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#FF7A00] uppercase font-bold">{item.storeName}</span>
                <h4 className="text-sm font-black text-white">{item.name}</h4>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                <button
                  onClick={() => toast.success(`"${item.name}" ajouté au panier intelligent !`)}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#00E5FF]/30 transition-all"
                >
                  <ShoppingBag size={14} /> Commander
                </button>
                <button
                  onClick={() => removeFavorite(item.id)}
                  className="p-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-all cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Suggestion IA basée sur les favoris */}
      <div className="p-4 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-center gap-3">
        <Sparkles size={20} className="text-[#00E5FF]" />
        <div>
          <h4 className="text-xs font-bold text-white uppercase">Suggestion IA Market</h4>
          <p className="text-[11px] text-slate-300">"Puisque vous aimez les articles Cyberpunk, un nouveau drop de casques AR et de vestes tactiques est disponible dans la Boutique Pro."</p>
        </div>
      </div>
    </div>
  );
}