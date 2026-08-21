'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Image as ImageIcon, Video, Radio, Glasses, ShoppingBag, Heart, MessageSquare, Share2, ShieldCheck, Zap, Lock, Eye, Plus, AlertTriangle } from 'lucide-react';
import { usePlatformModuleControl } from '@/hooks/usePlatformModuleControl';
import AppErrorBoundary, { ARFallbackView, LiveFallbackView } from '@/components/ui/AppErrorBoundary';

type SocialFeedHubProps = {
  isDarkMode: boolean;
  vendorPlan?: 'basic' | 'pro' | 'premium';
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

type SocialPost = {
  id: string;
  type: 'image' | 'video' | 'live' | 'ar';
  store: string;
  title: string;
  mediaUrl: string;
  price: number;
  likes: number;
  commentsCount: number;
  badge: string;
  requiredPlan: 'basic' | 'pro' | 'premium';
};

export default function SocialFeedHub({ isDarkMode, vendorPlan = 'pro', onAddToCart }: SocialFeedHubProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'video' | 'live' | 'ar'>('all');
  const [likes, setLikes] = useState<{ [key: string]: boolean }>({});
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const { isModuleActive } = usePlatformModuleControl();

  const posts: SocialPost[] = [
    {
      id: 'post-1',
      type: 'image',
      store: 'DAKAR STREETWEAR LAB',
      title: 'Collection Capsule Été - Veste Bomber Urban Pro',
      mediaUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
      price: 65000,
      likes: 124,
      commentsCount: 18,
      badge: 'IMAGE CLASSIQUE / IA',
      requiredPlan: 'basic'
    },
    {
      id: 'post-2',
      type: 'video',
      store: 'SOLARIS WEAR DAKAR',
      title: 'Démo Reels : Présentation Casquette Snapback & Résistance',
      mediaUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
      price: 18500,
      likes: 256,
      commentsCount: 34,
      badge: 'VIDÉO REELS (IA MONTAGE)',
      requiredPlan: 'pro'
    },
    {
      id: 'post-3',
      type: 'ar',
      store: 'NOVAKORAX DIGITAL LABS',
      title: 'Essai Virtuel 3D / AR : Licence Logicielle & Dashboard Interactif',
      mediaUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
      price: 15000,
      likes: 410,
      commentsCount: 52,
      badge: 'INTERACTIVE AR / VR',
      requiredPlan: 'premium'
    },
    {
      id: 'post-4',
      type: 'live',
      store: 'DAKAR STREETWEAR LAB',
      title: 'LIVE STREAMING EXCLUSIF : Drop en direct avec l’IA Market',
      mediaUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
      price: 85000,
      likes: 890,
      commentsCount: 120,
      badge: 'LIVE STREAMING API',
      requiredPlan: 'premium'
    }
  ];

  const handleLike = (id: string) => {
    setLikes(prev => ({ ...prev, [id]: !prev[id] }));
    toast.success("❤️ Interaction enregistrée dans le Social Commerce !");
  };

  const handleBuyDirect = (post: SocialPost) => {
    if (onAddToCart) {
      onAddToCart({ name: post.title, price: post.price, storeOrigin: post.store });
    } else {
      toast.success(`🚀 Achat direct réussi pour "${post.title}" !`);
    }
  };

  const checkAccess = (requiredPlan: 'basic' | 'pro' | 'premium') => {
    if (requiredPlan === 'premium' && vendorPlan !== 'premium') return false;
    if (requiredPlan === 'pro' && vendorPlan === 'basic') return false;
    return true;
  };

  const filteredPosts = posts.filter(p => activeTab === 'all' || p.type === activeTab);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête du Fil Social Multimédia */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/20 text-[#00E5FF] border border-cyan-500/30">
            <Sparkles size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">
              Fil Social Multimédia & Achat Direct
            </h3>
            <p className="text-xs text-slate-400">
              Formats interactifs, IA Market Recommandations & Social Commerce certifiés.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center gap-2 hover:opacity-90 transition-all"
        >
          <Plus size={16} /> Publier un Média Pro
        </button>
      </div>

      {/* Barre de filtrage des formats */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-black/80 border border-white/10 backdrop-blur-xl">
        {[
          { id: 'all', label: 'Tous les flux', icon: Sparkles },
          { id: 'image', label: 'Images Classiques', icon: ImageIcon },
          { id: 'video', label: 'Vidéos & Reels', icon: Video },
          { id: 'live', label: 'Live Streaming', icon: Radio },
          { id: 'ar', label: '3D & AR Interactif', icon: Glasses },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === tab.id ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Grille des publications du Fil Social */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPosts.map((post) => {
          const hasAccess = checkAccess(post.requiredPlan);
          const isLiked = likes[post.id];

          return (
            <div key={post.id} className="rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col justify-between relative group">
              
              {!hasAccess && (
                <div className="absolute inset-0 z-20 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <Lock size={32} className="text-[#FF7A00]" />
                  <h4 className="text-sm font-black uppercase text-white">Fonctionnalité Réservée ({post.requiredPlan.toUpperCase()})</h4>
                  <p className="text-xs text-slate-400">Mettez à niveau votre abonnement pour débloquer ce format multimédia intelligent.</p>
                </div>
              )}

              {/* En-tête du post */}
              <div className="p-4 flex items-center justify-between border-b border-white/10">
                <span className="text-xs font-mono font-bold text-[#00E5FF]">{post.store}</span>
                <span className="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-white/10 text-amber-400 uppercase">
                  {post.badge}
                </span>
              </div>

              {/* Média */}
              <div className="relative h-64 w-full overflow-hidden bg-black">
                {post.type === 'live' && !isModuleActive('live_shopping') ? (
                  <div className="w-full h-full flex items-center justify-center p-4 bg-slate-950/90">
                    <LiveFallbackView />
                  </div>
                ) : (
                  <>
                    <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <h4 className="text-sm font-black text-white leading-snug">{post.title}</h4>
                      <p className="text-sm font-mono font-black text-[#FF7A00] pt-1">{post.price.toLocaleString()} FCFA</p>
                    </div>
                  </>
                )}
              </div>

              {/* Actions & Social Commerce */}
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-white/10 pb-3">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 transition-all cursor-pointer ${isLiked ? 'text-rose-500' : 'hover:text-white'}`}
                  >
                    <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} /> {post.likes + (isLiked ? 1 : 0)} J'aime
                  </button>
                  <span className="flex items-center gap-1.5"><MessageSquare size={16} /> {post.commentsCount} Commentaires IA</span>
                  <button onClick={() => toast.success("🔗 Lien de partage Social Commerce copié !")} className="flex items-center gap-1.5 hover:text-white cursor-pointer">
                    <Share2 size={16} /> Partager
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!isModuleActive('ar_virtual_fitting')) {
                        toast.error("👓 L'essai virtuel AR est temporairement indisponible.");
                      } else {
                        toast.success("👓 Lancement de l'essai virtuel AR / VR...");
                      }
                    }}
                    className="py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Glasses size={14} className="text-purple-400" /> Essai AR
                  </button>
                  <button
                    onClick={() => handleBuyDirect(post)}
                    className="py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag size={14} /> Acheter Direct
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Modale de publication simplifiée */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-[#00E5FF]/40 text-white space-y-6 shadow-2xl relative">
            <button onClick={() => setIsUploadModalOpen(false)} className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">✕</button>
            <h4 className="text-lg font-black uppercase tracking-wider flex items-center gap-2">
              <Plus size={20} className="text-[#00E5FF]" /> Publier un Média Social
            </h4>
            <div className="space-y-4 text-xs">
              <div className="p-4 border-2 border-dashed border-white/20 rounded-2xl text-center space-y-2 cursor-pointer hover:border-[#00E5FF]">
                <p className="font-bold text-white">Glissez-déposez votre média (Image, Vidéo, 3D AR)</p>
                <span className="text-[10px] text-slate-400">Supervisé par l'IA Market & IA Master Heaven Terrence</span>
              </div>
              <input type="text" placeholder="Titre de la publication / Produit associé..." className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-white" />
              <button
                onClick={() => {
                  toast.success("✨ Média publié et vérifié par l'IA Market avec succès !");
                  setIsUploadModalOpen(false);
                }}
                className="w-full py-3.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black uppercase tracking-wider cursor-pointer shadow-lg"
              >
                Lancer la Publication →
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}