'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Bot, ShoppingBag, Star } from 'lucide-react';

type RecommendedItem = {
  id: string;
  name: string;
  price: number;
  store: string;
  image: string;
  matchScore: string;
  reason: string;
};

type AiRecommendationsProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function AiRecommendations({ isDarkMode, onAddToCart }: AiRecommendationsProps) {
  const [recommendations] = useState<RecommendedItem[]>([
    {
      id: 'rec-1',
      name: 'Pantalon Cargo Technique Noir',
      price: 55000,
      store: 'Boutique Officielle NOVAKORAX',
      image: 'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=600&q=80',
      matchScore: '98% Match',
      reason: 'S’accorde parfaitement avec vos derniers ajouts de streetwear.'
    },
    {
      id: 'rec-2',
      name: 'Sacoche Urbaine Antivol Pro',
      price: 32000,
      store: 'Boutique NOVAKORAX PRO',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
      matchScore: '94% Match',
      reason: 'Fréquemment acheté avec les vestes de votre historique.'
    }
  ]);

  const handleAdd = (item: RecommendedItem) => {
    if (onAddToCart) {
      onAddToCart({ name: item.name, price: item.price, storeOrigin: item.store });
    } else {
      toast.success(`✨ "${item.name}" ajouté au Panier IA !`);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn py-2">
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-3 shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30' : 'bg-white border-[#FF7A00]/30'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Sparkles size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">Recommandations Intelligentes IA</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Analyses comportementales propulsées par IA Master
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {recommendations.map((rec) => (
          <div key={rec.id} className="p-4 rounded-3xl bg-black/60 border border-white/10 hover:border-[#00E5FF]/40 transition-all shadow-xl flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="relative w-full h-40 rounded-2xl overflow-hidden">
                <img src={rec.image} alt={rec.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-[#00E5FF] text-slate-950 uppercase shadow-md">
                  {rec.matchScore}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase">{rec.store}</span>
                <h4 className="text-xs font-black text-white">{rec.name}</h4>
                <p className="text-sm font-mono font-black text-[#FF7A00]">{rec.price.toLocaleString()} FCFA</p>
              </div>
              <p className="text-[11px] text-slate-400 italic bg-white/5 p-2.5 rounded-xl border border-white/5">
                💡 "{rec.reason}"
              </p>
            </div>
            <button
              onClick={() => handleAdd(rec)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ShoppingBag size={14} /> Ajouter au Panier IA
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}