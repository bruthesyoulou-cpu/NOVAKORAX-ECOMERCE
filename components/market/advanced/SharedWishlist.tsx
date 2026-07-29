'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Share2, Heart, ShoppingBag, Copy, Sparkles, Check, Trash2, Users, Lock, ShieldCheck } from 'lucide-react';

type WishlistItem = {
  id: string;
  name: string;
  price: number;
  store: string;
  image: string;
  addedBy: string;
};

type SharedWishlistProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function SharedWishlist({ isDarkMode, onAddToCart }: SharedWishlistProps) {
  const [wishlistName, setWishlistName] = useState("Wishlist Été & Cadeaux Pro");
  const [isSharedWithPartner, setIsSharedWithPartner] = useState(true);
  const [items, setItems] = useState<WishlistItem[]>([
    {
      id: 'w-1',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      store: 'DAKAR STREETWEAR LAB',
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
      addedBy: 'Malonga (Moi)'
    },
    {
      id: 'w-2',
      name: 'Casquette Snapback Solaris',
      price: 18500,
      store: 'SOLARIS WEAR DAKAR',
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
      addedBy: 'Dominique Kathleen'
    },
    {
      id: 'w-3',
      name: 'Hoodie Tactique Cyberpunk',
      price: 85000,
      store: 'DAKAR STREETWEAR LAB',
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
      addedBy: 'Malonga (Moi)'
    }
  ]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://novakorax-market.com/shared-wishlist/token-${Math.random().toString(36).substring(7)}`);
    toast.success("🔗 Lien de la Wishlist partagée copié dans le presse-papier !");
  };

  const handleRemoveItem = (id: string, name: string) => {
    setItems(items.filter(item => item.id !== id));
    toast.error(`🗑️ "${name}" retiré de la liste partagée.`);
  };

  const handleBuyItem = (item: WishlistItem) => {
    if (onAddToCart) {
      onAddToCart({ name: item.name, price: item.price, storeOrigin: item.store });
    } else {
      toast.success(`✨ "${item.name}" transféré vers le Panier IA !`);
    }
  };

  const totalPrice = items.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête de la Wishlist Partagée */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Users size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Wishlist Partagée & Réseau</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 uppercase">
                Synchro Live
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Partagez vos coups de cœur avec vos proches ou votre partenaire en toute fluidité.
            </p>
          </div>
        </div>

        <button
          onClick={handleCopyLink}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center gap-2 hover:opacity-90 transition-all"
        >
          <Share2 size={16} /> Partager le Lien Unique
        </button>
      </div>

      {/* Barre d'information & Contrôles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-lg space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Nom de la collection</span>
          <input 
            type="text" 
            value={wishlistName}
            onChange={(e) => setWishlistName(e.target.value)}
            className="w-full bg-transparent text-sm font-black text-white focus:outline-none border-b border-white/20 pb-1"
          />
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-lg space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Articles enregistrés</span>
          <h4 className="text-xl font-mono font-black text-[#00E5FF]">{items.length} articles</h4>
        </div>

        <div className="p-5 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-lg space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Valeur totale wishlist</span>
          <h4 className="text-xl font-mono font-black text-[#FF7A00]">{totalPrice.toLocaleString()} FCFA</h4>
        </div>

      </div>

      {/* Grille des articles de la Wishlist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col justify-between group relative">
            
            <div className="absolute top-4 left-4 z-10">
              <span className="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-black/80 backdrop-blur-md text-[#FF7A00] border border-white/10 uppercase">
                Ajouté par : {item.addedBy}
              </span>
            </div>

            <div className="relative h-48 w-full overflow-hidden bg-black">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70" />
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#00E5FF]">{item.store}</span>
                <h4 className="text-sm font-black text-white leading-snug">{item.name}</h4>
                <p className="text-sm font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                <button
                  onClick={() => handleRemoveItem(item.id, item.name)}
                  className="py-2.5 rounded-xl bg-white/10 hover:bg-rose-500/20 text-xs font-bold text-slate-300 hover:text-rose-400 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 size={14} /> Retirer
                </button>
                <button
                  onClick={() => handleBuyItem(item)}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={14} /> Acheter
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Note de sécurité IA Market */}
      <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center gap-3 text-xs text-cyan-300">
        <ShieldCheck size={20} className="shrink-0 text-[#00E5FF]" />
        <span>Les listes partagées sont cryptées et synchronisées en temps réel. Seules les personnes disposant de votre lien unique peuvent y accéder et ajouter des articles.</span>
      </div>

    </div>
  );
}