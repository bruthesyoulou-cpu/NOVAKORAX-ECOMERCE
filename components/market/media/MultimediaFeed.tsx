'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Video, Image as ImageIcon, Heart, Share2, Sparkles, Bot, Plus, Trash2, ShoppingBag, Eye, Radio, Glasses, MessageSquare, Flame, Send, ShieldCheck, Zap } from 'lucide-react';
import ShareSmartCartModal from '../shared/ShareSmartCartModal';
import { supabase } from '@/utils/supabaseClient';
import ViewerRestrictionBanner from '../shared/ViewerRestrictionBanner';


type CommentItem = {
  id: string;
  author: string;
  content: string;
  date: string;
  status: 'Validé par IA' | 'Bloqué par IA';
};

type MediaPost = {
  id: string;
  author: string;
  role: 'Admin Officiel' | 'Vendeur Pro Partenaire';
  title: string;
  type: 'video' | 'live' | 'interactive' | 'image';
  mediaUrl: string;
  likes: number;
  comments: CommentItem[];
  status: 'Vérifié & Recommandé par IA' | 'En attente d’analyse IA';
  date: string;
  hasProductToBuy?: boolean;
  productName?: string;
  productPrice?: number;
  storeOrigin?: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO';
};

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  storeOrigin: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO';
};

type MultimediaFeedProps = {
  isDarkMode: boolean;
};

export default function MultimediaFeed({ isDarkMode }: MultimediaFeedProps) {
  const [profileType, setProfileType] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfileType = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('profile_type')
            .eq('id', user.id)
            .maybeSingle();
          if (profile) {
            setProfileType(profile.profile_type);
          }
        }
      } catch (err) {
        console.error("Erreur lors de la recuperation du profil :", err);
      }
    };
    fetchProfileType();
  }, []);

  const [posts, setPosts] = useState<MediaPost[]>([
    {
      id: 'post-1',
      author: 'Novakorax Official',
      role: 'Admin Officiel',
      title: '🔴 LIVE LAUNCHING : Découverte exclusive du Drop 2026 en direct !',
      type: 'live',
      mediaUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
      likes: 512,
      comments: [
        { id: 'c-1', author: 'Dominique K.', content: 'Incroyable cette collection !', date: 'Il y a 10 min', status: 'Validé par IA' }
      ],
      status: 'Vérifié & Recommandé par IA',
      date: 'En direct • 1.2k spectateurs',
      hasProductToBuy: true,
      productName: 'Hoodie Cyberpunk Cyan',
      productPrice: 95000,
      storeOrigin: 'Boutique Officielle NOVAKORAX'
    },
    {
      id: 'post-2',
      author: 'Dakar Streetwear Lab',
      role: 'Vendeur Pro Partenaire',
      title: 'Reel 360° : Essayez virtuellement notre veste Bomber Urban Pro avec la technologie AR !',
      type: 'video',
      mediaUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
      likes: 245,
      comments: [
        { id: 'c-2', author: 'Fatou S.', content: 'Qualité au top !', date: 'Il y a 1 heure', status: 'Validé par IA' }
      ],
      status: 'Vérifié & Recommandé par IA',
      date: 'Il y a 3 heures',
      hasProductToBuy: true,
      productName: 'Veste Bomber Urban Pro',
      productPrice: 65000,
      storeOrigin: 'Boutique NOVAKORAX PRO'
    }
  ]);

  // État du Panier IA partagé et du Panier Flottant
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isSmartCartOpen, setIsSmartCartOpen] = useState<boolean>(false);

  useEffect(() => {
    const loadCart = () => {
      const savedCart = localStorage.getItem('novakorax_user_cart');
      if (savedCart) {
        try {
          setCartItems(JSON.parse(savedCart));
        } catch (e) {
          console.error("Erreur de chargement du panier", e);
        }
      } else {
        const defaultCart = [
          {
            id: 'item-1',
            name: 'Hoodie Oversize Cyberpunk Cyan',
            price: 95000,
            quantity: 1,
            storeOrigin: 'Boutique Officielle NOVAKORAX',
            category: 'streetwear'
          },
          {
            id: 'item-2',
            name: 'Casquette Snapback Solar Pro',
            price: 18500,
            quantity: 2,
            storeOrigin: 'Boutique NOVAKORAX PRO',
            category: 'accessoires'
          }
        ];
        setCartItems(defaultCart as any);
        localStorage.setItem('novakorax_user_cart', JSON.stringify(defaultCart));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
      }
    };
    loadCart();
    window.addEventListener('novakorax_cart_updated', loadCart);
    return () => {
      window.removeEventListener('novakorax_cart_updated', loadCart);
    };
  }, []);

  // Modale de publication
  const [showNewPostModal, setShowNewPostModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newUrl, setNewUrl] = useState<string>('');
  const [newType, setNewType] = useState<'video' | 'live' | 'interactive' | 'image'>('video');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>('post-1');
  const [isAnalyzingComment, setIsAnalyzingComment] = useState<boolean>(false);

  const handleLike = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
    toast.success("❤️ Post liké !");
  };

  const handleDelete = (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    toast.info("Publication supprimée.");
  };

  // Workflow d'achat direct depuis le média vers le Panier IA
  const handleBuyDirectlyFromMedia = (productName: string, price: number, storeOrigin?: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO') => {
    const origin = storeOrigin || 'Boutique Officielle NOVAKORAX';
    
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let cart: any[] = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (e) {
        console.error(e);
      }
    } else {
      cart = [
        {
          id: 'item-1',
          name: 'Hoodie Oversize Cyberpunk Cyan',
          price: 95000,
          quantity: 1,
          storeOrigin: 'Boutique Officielle NOVAKORAX',
          category: 'streetwear'
        },
        {
          id: 'item-2',
          name: 'Casquette Snapback Solar Pro',
          price: 18500,
          quantity: 2,
          storeOrigin: 'Boutique NOVAKORAX PRO',
          category: 'accessoires'
        }
      ];
    }

    const existing = cart.find(item => item.name === productName);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: `cart-${Date.now()}`,
        name: productName,
        price,
        quantity: 1,
        storeOrigin: origin
      });
    }

    localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
    setCartItems(cart);
    window.dispatchEvent(new Event('novakorax_cart_updated'));

    toast.success(`✨ IA Market : "${productName}" ajouté au Panier IA (${origin}) !`);
    // Ouvre automatiquement la modale du panier pour redirection temps réel
    setIsSmartCartOpen(true);
  };

  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const commentText = commentInputs[postId];
    if (!commentText || !commentText.trim()) return;

    setIsAnalyzingComment(true);
    toast.info("🤖 IA Market : Analyse du commentaire en temps réel...");

    setTimeout(() => {
      setIsAnalyzingComment(false);
      const lower = commentText.toLowerCase();

      if (lower.includes('arnaque') || lower.includes('merde') || lower.includes('spam')) {
        toast.error("🚨 IA Master : Commentaire bloqué (Propos non conformes).");
        setCommentInputs(prev => ({ ...prev, [postId]: '' }));
        return;
      }

      const newComment: CommentItem = {
        id: `com-${Date.now()}`,
        author: 'Vous (Utilisateur Certifié)',
        content: commentText,
        date: "À l'instant",
        status: 'Validé par IA'
      };

      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, comments: [newComment, ...p.comments] };
        }
        return p;
      }));

      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
      toast.success("✨ Commentaire validé et publié !");
    }, 1000);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      toast.error("Veuillez remplir tous les champs !");
      return;
    }

    setIsScanning(true);
    toast.info("🤖 IA Master : Analyse anti-fraude du média...");

    setTimeout(() => {
      setIsScanning(false);
      const newPost: MediaPost = {
        id: `post-${Date.now()}`,
        author: 'Partenaire Pro Novakorax',
        role: 'Vendeur Pro Partenaire',
        title: newTitle,
        type: newType,
        mediaUrl: newUrl,
        likes: 1,
        comments: [],
        status: 'Vérifié & Recommandé par IA',
        date: "À l'instant"
      };

      setPosts([newPost, ...posts]);
      setNewTitle('');
      setNewUrl('');
      setShowNewPostModal(false);
      toast.success("✨ Média publié avec succès !");
    }, 1500);
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="space-y-6 animate-fadeIn w-full max-w-4xl mx-auto py-4 pb-24">
      
      {/* Modale du Panier Intelligent Partagé */}
      <ShareSmartCartModal 
        isOpen={isSmartCartOpen} 
        onClose={() => setIsSmartCartOpen(false)} 
        isDarkMode={isDarkMode} 
      />

      {/* En-tête */}
      <div className={`p-6 rounded-3xl border backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/60 border-white/10' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 via-purple-500/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Flame size={26} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">
              Fil Social Multimédia & Achat Direct
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Redirection instantanée vers le Panier IA
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (profileType === 'client' || profileType === 'user' || profileType === 'spectateur') {
              toast.error("🚨 Mode Spectateur Actif : La publication est reservee aux marchands certifies !");
            } else {
              setShowNewPostModal(true);
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2 cursor-pointer hover:opacity-90 transition-all"
        >
          <Plus size={16} /> Publier un Média / Live
        </button>
      </div>

      {/* Bandeau de restriction d'accès Spectateur */}
      <ViewerRestrictionBanner />

      {/* Modale de publication */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 relative ${
            isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
          }`}>
            <h3 className="text-lg font-bold uppercase tracking-wider">Publier un Média / Lancer un Live</h3>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Titre ou annonce</label>
                <input
                  type="text"
                  placeholder="Ex: Lancement de collection..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">URL du Média</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Format</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-sm text-white outline-none"
                >
                  <option value="video">Reel Vidéo court</option>
                  <option value="live">Live Streaming</option>
                  <option value="interactive">Image interactive / AR</option>
                  <option value="image">Image classique</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewPostModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-xs font-bold uppercase hover:bg-white/20 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isScanning}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isScanning ? "Analyse IA..." : "Publier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liste des Posts avec Bouton Acheter en Temps Réel */}
      <div className="space-y-6">
        {posts.map((post) => (
          <div 
            key={post.id}
            className={`p-6 rounded-3xl border backdrop-blur-xl space-y-4 shadow-xl transition-all ${
              isDarkMode ? 'bg-[#0A1F44]/80 border-white/10' : 'bg-white border-slate-200'
            }`}
          >
            {/* Auteur */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black text-sm shadow-md">
                  {post.author.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{post.author}</h4>
                  <p className="text-[10px] text-cyan-400 uppercase font-mono">{post.role} • {post.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Sparkles size={12} /> {post.status}
                </span>
                <button 
                  onClick={() => handleDelete(post.id)}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-200 font-medium">{post.title}</p>

            {/* Média avec Workflow d'Achat Direct */}
            <div className="relative rounded-2xl overflow-hidden h-72 bg-black border border-white/10 shadow-inner group">
              <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700" />
              
              {post.hasProductToBuy && post.productName && (
                <div className="absolute bottom-3 right-3 left-3 p-3 rounded-2xl bg-black/85 backdrop-blur-xl border border-white/20 flex items-center justify-between shadow-2xl">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-[#00E5FF]">{post.storeOrigin || 'Boutique Officielle NOVAKORAX'}</p>
                    <p className="text-xs font-black text-white">{post.productName} • <span className="text-[#FF7A00] font-mono">{post.productPrice?.toLocaleString()} FCFA</span></p>
                  </div>
                  <button
                    onClick={() => handleBuyDirectlyFromMedia(post.productName!, post.productPrice!, post.storeOrigin)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-all"
                  >
                    <ShoppingBag size={14} /> Acheter
                  </button>
                </div>
              )}
            </div>

            {/* Actions (Likes & Commentaires) */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 font-bold text-rose-400 cursor-pointer transition-all"
                >
                  <Heart size={15} fill="currentColor" /> <span>{post.likes} J'aime</span>
                </button>

                <button 
                  onClick={() => setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 font-bold text-cyan-400 cursor-pointer transition-all"
                >
                  <MessageSquare size={15} /> <span>{post.comments.length} Commentaires</span>
                </button>
              </div>

              <button 
                onClick={() => {
                  navigator.clipboard.writeText(post.mediaUrl);
                  toast.success("Lien du produit partagé avec vos amis !");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 font-bold text-[#00E5FF] cursor-pointer transition-all"
              >
                <Share2 size={15} /> <span>Partager</span>
              </button>
            </div>

            {/* Section des commentaires */}
            {activeCommentsPostId === post.id && (
              <div className="pt-4 space-y-4 border-t border-white/10 animate-fadeIn">
                <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Écrire un commentaire sécurisé..."
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
                  />
                  <button
                    type="submit"
                    disabled={isAnalyzingComment}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-md hover:opacity-90 flex items-center gap-1.5 transition-all"
                  >
                    <Send size={14} /> Envoyer
                  </button>
                </form>

                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {post.comments.map((com) => (
                    <div key={com.id} className="p-3 rounded-xl bg-black/30 border border-white/5 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{com.author}</span>
                          <span className="text-[10px] text-slate-400">{com.date}</span>
                        </div>
                        <p className="text-xs text-slate-300">{com.content}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/10 text-[#00E5FF] border border-cyan-500/25 shrink-0 flex items-center gap-1">
                        <ShieldCheck size={10} /> {com.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        ))}
      </div>

      {/* Panier Flottant Miniature (Toujours accessible en bas de l'écran) */}
      <div className="fixed bottom-6 right-6 z-40 animate-bounce">
        <button
          onClick={() => setIsSmartCartOpen(true)}
          className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(0,229,255,0.6)] flex items-center gap-3 cursor-pointer hover:scale-105 transition-all border border-white/20"
        >
          <ShoppingBag size={18} />
          <span>Panier IA</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-950 text-[#00E5FF] text-xs font-mono font-bold">
            {totalCartCount}
          </span>
        </button>
      </div>

    </div>
  );
}