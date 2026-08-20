'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Play, Pause, ShoppingBag, Heart, Sparkles, MessageSquare, Share2, Bot, ShieldCheck, ChevronUp, ChevronDown, Glasses } from 'lucide-react';

export type ReelProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
  storeOrigin: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO';
  category: string;
};

export type Reel = {
  id: string;
  videoUrl: string;
  title: string;
  author: string;
  likes: number;
  commentsCount: number;
  product: ReelProduct;
};

type ReelsViewerProps = {
  isDarkMode: boolean;
  onOpenARFitting: (product: ReelProduct) => void;
};

const REELS_DATA: Reel[] = [
  {
    id: 'reel-1',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-models-walking-on-a-catwalk-43283-large.mp4',
    title: 'Drop Officiel Cyberpunk 2026 - Le Style Urbain Luminescent ⚡',
    author: 'Novakorax Official',
    likes: 1845,
    commentsCount: 92,
    product: {
      id: 'item-1',
      name: 'Hoodie Oversize Cyberpunk Cyan',
      price: 95000,
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
      storeOrigin: 'Boutique Officielle NOVAKORAX',
      category: 'streetwear'
    }
  },
  {
    id: 'reel-2',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-stylish-man-with-sunglasses-walking-in-the-city-41457-large.mp4',
    title: 'Dakar Streetwear Lab : Le Bomber Urban Pro en Action 🧬',
    author: 'Dakar Streetwear Lab',
    likes: 934,
    commentsCount: 45,
    product: {
      id: 'item-3',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
      storeOrigin: 'Boutique NOVAKORAX PRO',
      category: 'streetwear'
    }
  },
  {
    id: 'reel-3',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-night-portrait-42589-large.mp4',
    title: 'Vibe Nocturne & Accessoires Pro : Snapback Solar dispo ! 🧢',
    author: 'Novakorax Pro',
    likes: 1204,
    commentsCount: 67,
    product: {
      id: 'item-2',
      name: 'Casquette Snapback Solar Pro',
      price: 18500,
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80',
      storeOrigin: 'Boutique NOVAKORAX PRO',
      category: 'accessoires'
    }
  }
];

export default function ReelsViewer({ isDarkMode, onOpenARFitting }: ReelsViewerProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [likedReels, setLikedReels] = useState<Record<string, boolean>>({});
  const [likesCount, setLikesCount] = useState<Record<string, number>>(
    REELS_DATA.reduce((acc, reel) => ({ ...acc, [reel.id]: reel.likes }), {})
  );
  const [isLoadingVideo, setIsLoadingVideo] = useState<boolean>(false);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    // Simuler un chargement lazy/IA au changement de Reel
    setIsLoadingVideo(true);
    const timer = setTimeout(() => {
      setIsLoadingVideo(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [activeIndex]);

  useEffect(() => {
    // Gérer la lecture/pause selon le Reel actif et l'état isPlaying
    REELS_DATA.forEach((reel, index) => {
      const vid = videoRefs.current[reel.id];
      if (vid) {
        if (index === activeIndex && isPlaying && !isLoadingVideo) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });
  }, [activeIndex, isPlaying, isLoadingVideo]);

  const handleTogglePlay = () => {
    setIsPlaying(prev => !prev);
  };

  const handleNext = () => {
    if (activeIndex < REELS_DATA.length - 1) {
      setActiveIndex(prev => prev + 1);
      setIsPlaying(true);
    } else {
      toast.info("Vous avez vu tous les Reels ! Retour au début.");
      setActiveIndex(0);
      setIsPlaying(true);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  const handleLike = (reelId: string) => {
    const isLiked = likedReels[reelId];
    setLikedReels(prev => ({ ...prev, [reelId]: !isLiked }));
    setLikesCount(prev => ({
      ...prev,
      [reelId]: isLiked ? prev[reelId] - 1 : prev[reelId] + 1
    }));

    if (!isLiked) {
      toast.success("❤️ Ajouté à vos coups de cœur !");
    }
  };

  const handleBuy1Click = (product: ReelProduct) => {
    // Ajouter au panier local novakorax_user_cart
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let cart: any[] = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (e) {
        console.error(e);
      }
    }

    const existing = cart.find(item => item.name === product.name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: `cart-${Date.now()}`,
        name: product.name,
        price: product.price,
        quantity: 1,
        storeOrigin: product.storeOrigin,
        category: product.category
      });
    }

    localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('novakorax_cart_updated'));
    toast.success(`✨ In-Stream : "${product.name}" ajouté au Panier IA !`);
  };

  const currentReel = REELS_DATA[activeIndex];

  return (
    <div className={`p-4 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-col items-center ${
      isDarkMode ? 'bg-[#0E244E]/60 border-[#00E5FF]/20 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      {/* En-tête */}
      <div className="w-full flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Play size={18} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider font-sans">In-Stream Shopping Reels</h4>
            <p className="text-[10px] text-slate-400">Défilement vertical et achat immédiat</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <button 
            onClick={handlePrev}
            disabled={activeIndex === 0}
            className={`p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all ${
              activeIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <ChevronUp size={16} />
          </button>
          <button 
            onClick={handleNext}
            className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
          >
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      {/* Lecteur Immersif Mobile-Style (Vertical) */}
      <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl flex items-center justify-center">
        {/* Lazy Loading Placeholder */}
        {isLoadingVideo ? (
          <div className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-full border-4 border-t-purple-500 border-r-cyan-400 border-b-transparent border-l-transparent animate-spin"></div>
            <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest animate-pulse">Analyse IA Anti-Fraude...</p>
          </div>
        ) : null}

        {/* Video Tag */}
        <video
          ref={el => { videoRefs.current[currentReel.id] = el; }}
          src={currentReel.videoUrl}
          className="w-full h-full object-cover opacity-80"
          loop
          muted
          playsInline
          onClick={handleTogglePlay}
        />

        {/* Play/Pause Button Overlay */}
        {!isPlaying && !isLoadingVideo && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
            <div className="p-4 rounded-full bg-black/60 border border-white/20 text-white animate-scaleIn">
              <Play size={28} className="fill-white" />
            </div>
          </div>
        )}

        {/* Gradient Overlay for bottom readable content */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 pointer-events-none" />

        {/* Top Indicators */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-[10px] font-bold font-mono">{currentReel.author}</span>
          </div>
          <div className="flex items-center gap-1 bg-purple-500/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-white border border-purple-400/40">
            <Bot size={11} />
            <span>IA Validé</span>
          </div>
        </div>

        {/* Side Actions Overlay (Like, Share, AR Try) */}
        <div className="absolute right-3 bottom-36 flex flex-col items-center gap-4 z-10">
          {/* Like */}
          <button
            onClick={() => handleLike(currentReel.id)}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              likedReels[currentReel.id]
                ? 'bg-rose-500 border-rose-400 text-white shadow-lg'
                : 'bg-black/60 border-white/10 text-white hover:bg-black/80'
            }`}
          >
            <Heart size={18} className={likedReels[currentReel.id] ? 'fill-white' : ''} />
          </button>
          <span className="text-[10px] font-bold text-white font-mono -mt-3 drop-shadow-md">
            {likesCount[currentReel.id]}
          </span>

          {/* AR Fit Button */}
          <button
            onClick={() => {
              toast.info(`🕶️ Lancement de la Cabine AR pour ${currentReel.product.name}...`);
              onOpenARFitting(currentReel.product);
            }}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 border border-purple-400/40 text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all cursor-pointer"
            title="Essayer en réalité augmentée"
          >
            <Glasses size={18} />
          </button>
          <span className="text-[9px] font-bold text-purple-300 font-mono -mt-3 drop-shadow-md">AR</span>

          {/* Share */}
          <button
            onClick={() => {
              navigator.clipboard.writeText(currentReel.videoUrl);
              toast.success("Lien de la vidéo copié !");
            }}
            className="w-10 h-10 rounded-full bg-black/60 border border-white/10 text-white hover:bg-black/80 flex items-center justify-center transition-all cursor-pointer"
          >
            <Share2 size={16} />
          </button>
        </div>

        {/* Bottom Product Overlay (In-Stream Shopping) */}
        <div className="absolute bottom-3 left-3 right-3 z-10 space-y-3">
          <p className="text-xs font-medium text-slate-100 line-clamp-2 drop-shadow-md">
            {currentReel.title}
          </p>

          <div className="p-3 rounded-2xl bg-black/90 border border-[#00E5FF]/40 backdrop-blur-xl flex flex-col gap-2 shadow-2xl">
            <div className="flex items-start justify-between gap-1.5">
              <div>
                <span className="text-[8px] font-mono font-bold text-[#00E5FF] uppercase tracking-wider block">
                  Achat Direct In-Stream
                </span>
                <h5 className="text-[11px] font-bold text-white leading-tight">
                  {currentReel.product.name}
                </h5>
                <p className="text-xs font-mono text-[#FF7A00] font-black pt-0.5">
                  {currentReel.product.price.toLocaleString()} FCFA
                </p>
              </div>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 border border-white/5 self-start font-mono uppercase">
                {currentReel.product.storeOrigin === 'Boutique Officielle NOVAKORAX' ? 'OFFICIEL' : 'PRO'}
              </span>
            </div>

            <button
              onClick={() => handleBuy1Click(currentReel.product)}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90 transition-all"
            >
              <ShoppingBag size={12} /> Acheter 1-Clic
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
