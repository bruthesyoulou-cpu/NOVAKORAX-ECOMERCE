'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Video, Radio, Users, ShoppingBag, MessageCircle } from 'lucide-react';

type LiveStreamProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function LiveCollectionStream({ isDarkMode, onAddToCart }: LiveStreamProps) {
  const [isLiked, setIsLiked] = useState<boolean>(false);

  const featuredLiveItem = {
    name: 'Hoodie Édition Limitée Live Cyber',
    price: 85000,
    store: 'Boutique Officielle NOVAKORAX'
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn py-2">
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-4 shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30' : 'bg-white border-[#FF7A00]/30'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
              <Radio size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-white">Live Collection Stream</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Users size={13} className="text-[#00E5FF]" /> 1,420 spectateurs en direct - Présentation officielle
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-rose-500 text-white animate-bounce">
            EN DIRECT
          </span>
        </div>

        {/* Lecteur Vidéo simulé du Live */}
        <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
          <img 
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=80" 
            alt="Live Stream" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          
          {/* Article en vedette dans le Live */}
          <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase">À la une dans le Live</span>
              <h4 className="text-xs font-black text-white">{featuredLiveItem.name}</h4>
              <p className="text-xs font-mono font-black text-[#FF7A00]">{featuredLiveItem.price.toLocaleString()} FCFA</p>
            </div>
            <button
              onClick={() => {
                if (onAddToCart) onAddToCart({ ...featuredLiveItem, storeOrigin: (featuredLiveItem as any).store || 'Boutique' });
                toast.success("✨ Article du live ajouté au panier !");
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer shadow-lg hover:opacity-90"
            >
              Acheter en 1-clic
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}