'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Play, Pause, ShoppingBag, Heart, Sparkles, MessageSquare, Share2, Bot, ShieldCheck } from 'lucide-react';

type ReelItem = {
  id: string;
  title: string;
  author: string;
  videoUrl: string;
  productName: string;
  productPrice: number;
  likesCount: number;
};

type InStreamShoppingReelsProps = {
  isDarkMode: boolean;
};

export default function InStreamShoppingReels({ isDarkMode }: InStreamShoppingReelsProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentReelIndex, setCurrentReelIndex] = useState<number>(0);
  const [likes, setLikes] = useState<number>(1420);
  const [hasLiked, setHasLiked] = useState<boolean>(false);

  const reelsList: ReelItem[] = [
    {
      id: 'reel-1',
      title: 'Drop Officiel Cyberpunk 2026 - Le Style Urbain Ultime',
      author: 'Novakorax Studios',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-models-walking-on-a-catwalk-43283-large.mp4',
      productName: 'Hoodie Oversize Cyberpunk Cyan',
      productPrice: 95000,
      likesCount: 1420
    },
    {
      id: 'reel-2',
      title: 'Collection Accessoires Pro & Snapback Solar',
      author: 'Novakorax Pro',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-stylish-man-with-sunglasses-walking-in-the-city-41457-large.mp4',
      productName: 'Casquette Snapback Solar Pro',
      productPrice: 18500,
      likesCount: 890
    }
  ];

  const currentReel = reelsList[currentReelIndex];

  const handleLike = () => {
    if (!hasLiked) {
      setLikes(prev => prev + 1);
      setHasLiked(true);
      toast.success("❤️ Coup de cœur enregistré sur ce Reel !");
    } else {
      setLikes(prev => prev - 1);
      setHasLiked(false);
    }
  };

  const handleAddToCartFromReel = () => {
    toast.success(`🛍️ "${currentReel.productName}" (${currentReel.productPrice.toLocaleString()} FCFA) ajouté au panier intelligent depuis le Reel !`);
  };

  const handleNextReel = () => {
    setCurrentReelIndex(prev => (prev + 1) % reelsList.length);
    setHasLiked(false);
    toast.info("📱 Passage au Reel suivant...");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/25 to-[#00E5FF]/25 text-purple-400 border border-purple-500/30">
            <Play size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Fil Social & In-Stream Shopping</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-purple-500/20 text-purple-300 uppercase">
                Reels Actifs 🎬
              </span>
            </div>
            <p className="text-xs text-slate-400">Regardez, vibrez et achetez instantanément les looks Novakorax.</p>
          </div>
        </div>

        <button
          onClick={handleNextReel}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
        >
          Reel Suivant ➡️
        </button>
      </div>

      {/* Lecteur de Reel Immersif */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/60 shadow-2xl aspect-[16/9] md:aspect-[21/9] flex items-center justify-center">
        
        {/* Vidéo en arrière-plan (simulation) */}
        <div className="absolute inset-0 opacity-60 bg-gradient-to-t from-black via-transparent to-black/40 flex items-center justify-center">
          <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest animate-pulse">[ Diffusion du média : {currentReel.title} ]</p>
        </div>

        {/* Informations de la vidéo et Produit Incrusté (In-Stream Shopping) */}
        <div className="absolute inset-0 p-6 flex flex-col justify-between z-10 pointer-events-none">
          
          {/* Haut du Reel : Auteur */}
          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold">{currentReel.author}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-purple-300 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <Bot size={14} className="text-[#00E5FF]" /> Modéré par IA Master
            </div>
          </div>

          {/* Bas du Reel : Fiche Produit en Achat Direct + Boutons d'interaction */}
          <div className="space-y-3 pointer-events-auto">
            
            <div className="max-w-md p-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-[#00E5FF]/40 flex items-center justify-between gap-4 shadow-2xl">
              <div>
                <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase tracking-wider">Achat Direct In-Stream</span>
                <h4 className="text-sm font-bold text-white">{currentReel.productName}</h4>
                <p className="text-xs font-mono text-emerald-400 font-bold">{currentReel.productPrice.toLocaleString()} FCFA</p>
              </div>

              <button
                onClick={handleAddToCartFromReel}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag size={14} /> Acheter 1-Clic
              </button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-200 drop-shadow-md">{currentReel.title}</p>
              
              {/* Boutons Like / Commentaires */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md border cursor-pointer transition-all ${
                    hasLiked ? 'bg-rose-500/20 border-rose-500 text-rose-400' : 'bg-black/50 border-white/10 text-white hover:bg-black/70'
                  }`}
                >
                  <Heart size={16} className={hasLiked ? 'fill-rose-400' : ''} />
                  <span className="text-xs font-mono font-bold">{likes}</span>
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-white hover:bg-black/70 cursor-pointer">
                  <MessageSquare size={16} />
                  <span className="text-xs font-mono">48</span>
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}