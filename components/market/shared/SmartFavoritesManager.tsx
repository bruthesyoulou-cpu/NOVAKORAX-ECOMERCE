'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, ShoppingBag, Sparkles, Share2, ShieldCheck, Trash2, Tag } from 'lucide-react';

type FavoriteItem = {
  id: string;
  name: string;
  store: string;
  price: number;
  category: string;
  solidaire: boolean;
};

type SmartFavoritesManagerProps = {
  isDarkMode: boolean;
};

export default function SmartFavoritesManager({ isDarkMode }: SmartFavoritesManagerProps) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([
    { id: 'fav-1', name: 'Veste Bomber Urban Pro', store: 'BOUTIQUE NOVAKORAX PRO', price: 65000, category: 'Textile', solidaire: true }
  ]);

  const handleAddToCartFromFavorites = (item: FavoriteItem) => {
    toast.success(`🛒 "${item.name}" transféré des favoris vers le Panier Actif en 1-clic !`);
  };

  const handleRemoveFavorite = (id: string, name: string) => {
    setFavorites(prev => prev.filter(fav => fav.id !== id));
    toast.info(`🗑️ "${name}" retiré de vos favoris.`);
  };

  const handleShareFavoritesList = () => {
    toast.success("🔗 Lien de partage de votre liste de favoris copié dans le presse-papier !");
  };

  return (
    <div className={`p-4 sm:p-6 rounded-3xl border space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-900'
    }`}>
      
      {/* En-tête Favoris & Actions Partage / IA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Heart size={16} className="fill-current text-rose-500" /> Favoris Sauvegardés ({favorites.length})
          </h3>
          <p className="text-[11px] text-slate-400">Supporte 50+ articles • Synchronisation IA Master & Panier Multi-boutiques</p>
        </div>

        <button 
          onClick={handleShareFavoritesList}
          className="px-3.5 py-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider hover:bg-purple-500/30 cursor-pointer flex items-center gap-1.5"
        >
          <Share2 size={14} /> Partager ma liste
        </button>
      </div>

      {/* Suggestions IA Market */}
      <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] shrink-0">
          <Sparkles size={16} />
        </div>
        <p className="text-xs text-slate-300">
          <strong className="text-[#00E5FF]">IA Market :</strong> Basé sur vos favoris, l'IA vous suggère des articles complémentaires en promotion (Collection Été FHT).
        </p>
      </div>

      {/* Liste des Favoris (Responsive) */}
      <div className="space-y-3">
        {favorites.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Aucun favori pour le moment. Cliquez sur le cœur d'un article pour l'ajouter ici !
          </div>
        ) : (
          favorites.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-4 hover:border-[#00E5FF]/40 transition-all">
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold text-rose-400 uppercase tracking-widest">{item.store}</span>
                <h4 className="text-sm font-black text-white">{item.name}</h4>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs font-mono font-bold text-[#00E5FF]">{item.price.toLocaleString()} FCFA</span>
                  {item.solidaire && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                      <Heart size={10} className="fill-current text-rose-400" /> Don Solidaire FHT 🤝
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleAddToCartFromFavorites(item)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-[10px] uppercase cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <ShoppingBag size={14} /> Mettre au Panier
                </button>
                <button 
                  onClick={() => handleRemoveFavorite(item.id, item.name)}
                  className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/30 cursor-pointer transition-all"
                  title="Retirer des favoris"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}