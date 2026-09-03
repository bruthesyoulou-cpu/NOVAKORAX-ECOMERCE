'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Store, Video, Users, CheckCircle2, ShoppingBag, ArrowLeft, ShieldCheck, Award, Heart, Sparkles, MessageSquare, Star, Send, Filter, Glasses, Gift, Zap, Lock, Truck, RefreshCcw, Crown, Check, ExternalLink, Globe } from 'lucide-react';
import ContextualHelpDrawer from '@/components/common/ContextualHelpDrawer';
import TermsAndConductModal from '@/components/legal/TermsAndConductModal';
import NfcIcon from '@/components/ui/icons/NfcIcon';
import CartIcon from '@/components/ui/icons/CartIcon';
import DecryptedText from '@/components/ui/animations/DecryptedText';
import TiltCard from '@/components/ui/animations/TiltCard';
import Spotlight from '@/components/ui/animations/Spotlight';
import ARVirtualFitting from './ARVirtualFitting';

type StoreFrontViewProps = {
  isDarkMode: boolean;
  storeName?: string;
  isOfficial?: boolean;
  onBack?: () => void;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

type OfficialProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  imageUrl?: string;
  isCollector?: boolean;
  blockchainHash?: string;
  model_3d_url?: string;
};

export default function StoreFrontView({ isDarkMode, storeName = "Novakorax Ecosystem Official Flagship", onBack, onAddToCart }: StoreFrontViewProps) {
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'media' | 'followers' | 'transparency' | 'subscription'>('catalog');
  
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [arProduct, setArProduct] = useState<OfficialProduct | null>(null);
  const [followerCount, setFollowerCount] = useState<number>(1245);
  const [isVipSubscribed, setIsVipSubscribed] = useState<boolean>(false);
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'vip_monthly' | 'vip_lifetime'>('free');
  
  // États filtres & messagerie
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [messagesList, setMessagesList] = useState<{ sender: string; text: string; time: string }[]>([
    { sender: 'Vendeur', text: 'Bonjour ! Bienvenue sur notre flagship officiel. Une question sur nos articles ?', time: 'Il y a 10 min' }
  ]);

  // Catalogue synchronisé en temps réel depuis l'admin
  const [products, setProducts] = useState<OfficialProduct[]>([
    { id: 'off-1', name: 'Veste Cyberpunk Collector FHT', category: 'Textile', price: 45000, stock: 25, description: 'Édition limitée officielle de la marque.', isCollector: true, blockchainHash: '0x8F93...C412 (Certifié sur Registre FHT)' }
  ]);

  // Modales Écosystème
  const [isKoraxModalOpen, setIsKoraxModalOpen] = useState<boolean>(false);
  const [isFhtModalOpen, setIsFhtModalOpen] = useState<boolean>(false);
  const [isLiveActive, setIsLiveActive] = useState<boolean>(false);
  const [isArModalOpen, setIsArModalOpen] = useState<boolean>(false);
  const [selectedBlockchainItem, setSelectedBlockchainItem] = useState<OfficialProduct | null>(null);

  // Charger les données, abonnements et catalogue en temps réel
  useEffect(() => {
    const loadStoreData = () => {
      const savedCount = localStorage.getItem('novakorax_follower_count');
      if (savedCount) setFollowerCount(Number(savedCount));

      const savedFollow = localStorage.getItem('novakorax_is_following');
      if (savedFollow === 'true') setIsFollowing(true);

      const savedSub = localStorage.getItem('novakorax_vip_subscription');
      if (savedSub) {
        const parsed = JSON.parse(savedSub);
        setIsVipSubscribed(parsed.active);
        setSubscriptionTier(parsed.tier);
      }

      const savedFavs = localStorage.getItem('novakorax_favorites');
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedProducts = localStorage.getItem('novakorax_store_products');
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts));
      }
    };

    loadStoreData();
    window.addEventListener('storage', loadStoreData);
    return () => window.removeEventListener('storage', loadStoreData);
  }, []);

  const toggleFavorite = (productId: string, productName: string) => {
    let updatedFavs;
    if (favorites.includes(productId)) {
      updatedFavs = favorites.filter(id => id !== productId);
      toast.error(`💔 "${productName}" retiré de vos favoris.`);
    } else {
      updatedFavs = [...favorites, productId];
      toast.success(`❤️ "${productName}" ajouté à vos favoris !`);
    }
    setFavorites(updatedFavs);
    localStorage.setItem('novakorax_favorites', JSON.stringify(updatedFavs));
  };

  const handleToggleFollow = () => {
    const newFollowingState = !isFollowing;
    setIsFollowing(newFollowingState);
    localStorage.setItem('novakorax_is_following', String(newFollowingState));

    let currentCount = followerCount;
    if (newFollowingState) {
      currentCount += 1;
      toast.success("🔔 Abonnement activé ! -20% débloqués.");
    } else {
      currentCount = Math.max(0, currentCount - 1);
      toast.info("🔕 Désabonné de la boutique.");
    }
    
    setFollowerCount(currentCount);
    localStorage.setItem('novakorax_follower_count', String(currentCount));
    window.dispatchEvent(new Event('storage'));
  };

  const handleSubscribe = (tier: 'vip_monthly' | 'vip_lifetime') => {
    setIsVipSubscribed(true);
    setSubscriptionTier(tier);
    localStorage.setItem('novakorax_vip_subscription', JSON.stringify({ active: true, tier }));
    toast.success(`👑 Abonnement ${tier === 'vip_lifetime' ? 'VIP Lifetime' : 'VIP Mensuel'} activé !`);
  };

  const handleCancelSubscription = () => {
    setIsVipSubscribed(false);
    setSubscriptionTier('free');
    localStorage.removeItem('novakorax_vip_subscription');
    toast.info("🔕 Abonnement VIP désactivé.");
  };

  const handleAddToCartAction = (product: OfficialProduct, finalPrice: number) => {
    if (onAddToCart) {
      onAddToCart({ name: product.name, price: finalPrice, storeOrigin: storeName });
    } else {
      toast.success(`🛒 "${product.name}" (${finalPrice.toLocaleString()} FCFA) ajouté au panier intelligent !`);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setMessagesList([...messagesList, { sender: 'Vous', text: chatMessage, time: 'À l’instant' }]);
    setChatMessage('');
    toast.success("💬 Message transmis au vendeur !");
  };

  const filteredProducts = products.filter(p => {
    if (selectedCategory === 'all') return true;
    return p.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className={`rounded-3xl backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 w-full max-w-full overflow-hidden transition-colors duration-500 border ${
      isDarkMode ? 'bg-[#0E244E]/95 border-[#00E5FF]/30 text-white' : 'bg-white/95 border-slate-200 text-slate-950'
    }`}>
      
      {/* Bouton de retour */}
      {onBack && (
        <div className="p-4 sm:px-8 sm:pt-6 pb-0 flex items-center justify-start">
          <button
            onClick={onBack}
            className="group px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-[#00E5FF]/20 border border-white/10 hover:border-[#00E5FF]/40 text-xs font-black uppercase tracking-wider text-white flex items-center gap-2 cursor-pointer transition-all shadow-md"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
            <span>Retour à l'Espace Market NOVAKORAX Ecosystem</span>
          </button>
        </div>
      )}

      {/* --- BANNIÈRE & IDENTITÉ --- */}
      <div className="relative w-full">
        <div className="h-40 sm:h-52 w-full bg-gradient-to-r from-[#0A1F44] via-[#FF7A00]/40 to-[#00E5FF]/40 relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/40" />
          <div className="absolute bottom-3 right-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-cyan-300 uppercase flex items-center gap-1.5">
            <Sparkles size={12} /> Flagship Certifié 2026 {isVipSubscribed && '• VIP Membre 👑'}
          </div>
        </div>

        <div className="px-4 sm:px-8 -mt-16 sm:-mt-20 relative z-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#00E5FF] to-[#FF7A00] p-1 shadow-2xl shrink-0">
              <div className="w-full h-full rounded-[22px] bg-[#0A1F44] flex items-center justify-center text-[#00E5FF]">
                <Store size={40} />
              </div>
            </div>

            <div className="space-y-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <DecryptedText text={storeName} className="text-lg sm:text-2xl font-black uppercase tracking-wider text-white" />
                <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase border border-[#00E5FF]/30 flex items-center gap-1">
                  <ShieldCheck size={12} /> Boutique Officielle 👑
                </span>
                <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-orange-500/20 text-orange-300 uppercase border border-orange-500/30 flex items-center gap-1">
                  <Users size={12} /> {followerCount.toLocaleString()} Abonnés
                </span>
              </div>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                Avant-garde du streetwear urbain et technologique. Créations exclusives, traçabilité rigoureuse et engagement solidaire permanent avec la Heaven Terrence Foundation (FHT).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto pb-1 flex-wrap">
            <button
              onClick={() => setIsChatOpen(true)}
              className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 font-black text-xs uppercase tracking-wider text-white transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <MessageSquare size={16} className="text-[#00E5FF]" /> Message
            </button>
            <button
              onClick={handleToggleFollow}
              className={`flex-1 sm:flex-none px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 ${
                isFollowing 
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300' 
                  : 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 hover:opacity-95'
              }`}
            >
              <Users size={16} /> {isFollowing ? 'Abonné ✓' : 'Suivre'}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-8 pt-0 space-y-6 sm:space-y-8">

        {/* --- LIENS ÉCOSYSTÈME --- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div 
            onClick={() => setIsFhtModalOpen(true)}
            className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-orange-500/30 flex items-center gap-3 cursor-pointer hover:border-orange-500 transition-all group"
          >
            <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400 shrink-0 group-hover:scale-110 transition-transform">
              <Heart size={20} className="fill-current" />
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase text-orange-300 flex items-center gap-1">
                Karma Solidaire FHT <ExternalLink size={10} />
              </h5>
              <p className="text-[11px] text-slate-300">Dons liés aux ventes reversés aux actions humanitaires.</p>
            </div>
          </div>

          <div 
            onClick={() => setIsKoraxModalOpen(true)}
            className="p-4 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 flex items-center gap-3 cursor-pointer hover:border-cyan-500 transition-all group"
          >
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase text-cyan-300 flex items-center gap-1">
                Korax Score : 4.9/5 <ExternalLink size={10} />
              </h5>
              <p className="text-[11px] text-slate-300">Indice de fiabilité maximal (Grade A+).</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 shrink-0">
              <Gift size={20} />
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase text-purple-300">Fidélité VIP</h5>
              <p className="text-[11px] text-slate-300">Cumulez 10 pts par 1 000 FCFA dépensés.</p>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 p-1.5 rounded-2xl bg-black/30 border border-white/10">
          <button onClick={() => setActiveTab('catalog')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'catalog' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛍️ Catalogue</button>
          <button onClick={() => setActiveTab('media')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'media' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🎥 Live & Médias</button>
          <button onClick={() => setActiveTab('followers')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'followers' ? 'bg-orange-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👥 Abonnés</button>
          <button onClick={() => setActiveTab('subscription')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'subscription' ? 'bg-amber-400 text-slate-950 shadow-md font-black' : 'text-amber-300 hover:text-white'}`}>👑 Abonnements VIP</button>
          <button onClick={() => setActiveTab('transparency')} className={`py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${activeTab === 'transparency' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛡️ Sécurité</button>
        </div>

        {/* Contenu dynamique par onglets */}
        <div className="pt-2 w-full max-w-full">
          {activeTab === 'catalog' ? (
            <div className="space-y-6">
              
              {/* Filtres & Showroom */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter size={14} className="text-[#00E5FF]" />
                  <span className="text-xs font-bold text-slate-300">Filtres :</span>
                  {[
                    { id: 'all', label: 'Tous' },
                    { id: 'textile', label: 'Textile' },
                    { id: 'accessoires', label: 'Accessoires' },
                    { id: 'launchpad', label: '🔮 Prochains Drops (Vote)' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${
                        selectedCategory === cat.id ? 'bg-[#00E5FF] text-slate-950 shadow-md font-black' : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setIsArModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider hover:bg-purple-500/30 cursor-pointer flex items-center gap-1.5"
                >
                  <Glasses size={14} /> Showroom 3D / AR
                </button>
              </div>

              {/* VUE LAUNCHPAD : PROCHAINS DROPS & VOTES KARMA */}
              {selectedCategory === 'launchpad' ? (
                <div className="space-y-4 animate-fadeIn">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/15 via-[#00E5FF]/10 to-transparent border border-purple-500/30 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black uppercase text-purple-300">🔮 Launchpad Novakorax & Précommandes 3D</h4>
                      <p className="text-[11px] text-slate-300">Votez avec vos points Karma pour financer la production des futurs prototypes streetwear.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        id: 'proto-1',
                        title: "Veste Holographique 'Nebula X'",
                        target: 50,
                        currentPreorders: 38,
                        votes: 420,
                        price: 52000,
                        tag: "En phase de vote Karma"
                      },
                      {
                        id: 'proto-2',
                        title: "Sneakers Streetwear Bio-Matrix",
                        target: 100,
                        currentPreorders: 84,
                        votes: 890,
                        price: 65000,
                        tag: "Financé à 84%"
                      }
                    ].map(proto => (
                      <div key={proto.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 hover:border-purple-500/40 transition-all space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-mono font-bold text-purple-400 uppercase">{proto.tag}</span>
                            <h5 className="text-sm font-bold text-white mt-0.5">{proto.title}</h5>
                          </div>
                          <span className="text-xs font-mono text-cyan-300 font-bold">{proto.votes} Karma Votes</span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Précommandes : {proto.currentPreorders} / {proto.target}</span>
                            <span>{Math.round((proto.currentPreorders / proto.target) * 100)}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full" style={{ width: `${(proto.currentPreorders / proto.target) * 100}%` }} />
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <span className="text-xs font-mono font-bold text-white">{proto.price.toLocaleString()} FCFA</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toast.success(`🗳️ +10 Karma attribués à "${proto.title}" !`)}
                              className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold hover:bg-purple-500/30 cursor-pointer"
                            >
                              Voter (10 Karma)
                            </button>
                            <button
                              onClick={() => toast.success(`📦 Précommande enregistrée pour "${proto.title}" (-20% garanti) !`)}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 text-[10px] font-black uppercase cursor-pointer"
                            >
                              Précommander
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* GRILLE PRODUITS AVEC DESCRIPTION VISIBLE EN TEMPS RÉEL */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredProducts.map((p) => {
                    const finalPrice = isVipSubscribed ? p.price * 0.8 : p.price;
                    const isFav = favorites.includes(p.id);
                    return (
                      <TiltCard key={p.id} className="h-full">
                        <Spotlight className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-lg h-full">
                        {isVipSubscribed && (
                          <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-black px-3 py-0.5 rounded-bl-xl uppercase">
                            -20% VIP Appliqué 👑
                          </div>
                        )}
                        
                        {/* Image optionnelle du produit */}
                        {p.imageUrl && (
                          <div className="w-full h-36 rounded-xl overflow-hidden bg-black/60 border border-white/10 relative">
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 uppercase">{p.category}</span>
                            <div className="flex items-center gap-2">
                              {p.isCollector && (
                                <button
                                  onClick={() => setSelectedBlockchainItem(p)}
                                  className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase flex items-center gap-1 cursor-pointer hover:bg-purple-500/30"
                                >
                                  <Lock size={10} /> Blockchain
                                </button>
                              )}
                              <button
                                onClick={() => toggleFavorite(p.id, p.name)}
                                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                  isFav ? 'bg-rose-500 text-white border-rose-600' : 'bg-black/40 text-slate-400 border-white/10 hover:text-white'
                                }`}
                                title="Ajouter aux favoris"
                              >
                                <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                            </div>
                          </div>

                          <h5 className="text-sm font-black text-white">{p.name}</h5>

                          {/* Innovation 1 : Badge Puce NFC & Certificat Numérique */}
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-mono text-cyan-300">
                            <NfcIcon size={14} className="shrink-0" />
                            <span>Puce NFC & Certificat Numérique Inclus</span>
                          </div>
                          
                          {/* DESCRIPTION CLAIRE ET DIRECTEMENT VISIBLE */}
                          <p className="text-xs text-slate-300 leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
                            {p.description || "Aucune description détaillée fournie pour cet article."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <div>
                            {isVipSubscribed ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-slate-400 line-through">{p.price.toLocaleString()} FCFA</span>
                                <span className="text-sm font-mono font-black text-amber-300">{finalPrice.toLocaleString()} FCFA</span>
                              </div>
                            ) : (
                              <span className="text-sm font-mono font-bold text-[#00E5FF]">{p.price.toLocaleString()} FCFA</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setArProduct(p)}
                              className="px-4 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-[10px] uppercase cursor-pointer hover:bg-purple-500/30 flex items-center gap-1.5 shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all"
                            >
                              🕶️ ESSAYAGE 3D / AR
                            </button>
                            {p.isCollector && (
                              <button 
                                onClick={() => toast.success(`🎲 Inscription au Tirage Anti-Bots (Raffle) validée ! Votre ticket VRF sécurisé a été généré.`)}
                                className="px-3 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-[10px] uppercase cursor-pointer hover:bg-purple-500/30 flex items-center gap-1"
                              >
                                🎲 Raffle
                              </button>
                            )}
                            <button 
                              onClick={() => handleAddToCartAction(p, finalPrice)}
                              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-[10px] uppercase cursor-pointer flex items-center gap-1.5 shadow-md hover:opacity-90"
                            >
                              <CartIcon size={14} className="text-slate-950 shrink-0" /> Ajouter
                            </button>
                          </div>
                        </div>
                      </Spotlight>
                    </TiltCard>
                  );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'media' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[#FF7A00]/20 to-amber-500/20 border border-[#FF7A00]/40">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-[#FF7A00] text-slate-950 animate-pulse">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-300">Live Shopping Actuel</h4>
                    <p className="text-[11px] text-slate-200">Présentation exclusive de la collection Cyberpunk & Drop FHT.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsLiveActive(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer shadow-lg hover:scale-105 transition-all"
                >
                  Rejoindre le Live 🔴
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Galerie Lookbooks & Vidéos</h4>
                <div className="p-5 rounded-2xl bg-black/30 border border-white/10 text-center text-xs text-slate-400">
                  Replays HD disponibles pour tous les abonnés de la boutique.
                </div>
              </div>
            </div>
          ) : activeTab === 'followers' ? (
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
                <Users size={16} /> Espace Communauté & Abonnés VIP ({followerCount.toLocaleString()} abonnés)
              </h4>
              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold">
                  <CheckCircle2 size={14} /> Flash Drop -20% actif pour les abonnés VIP.
                </div>
                <p className="text-xs text-slate-300">Recevez des codes promo exclusifs et participez aux votes des futurs designs.</p>
              </div>
            </div>
          ) : activeTab === 'subscription' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    <Crown size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-amber-300">Centre d'Abonnement VIP Novakorax</h4>
                    <p className="text-xs text-slate-400">Débloquez des avantages permanents et des réductions exclusives.</p>
                  </div>
                </div>
                {isVipSubscribed && (
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase border border-emerald-500/30">
                    Statut : Actif ({subscriptionTier === 'vip_lifetime' ? 'Lifetime' : 'Mensuel'}) 🟢
                  </span>
                )}
              </div>

              {isVipSubscribed ? (
                <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-black/40 to-[#00E5FF]/10 border border-amber-500/30 space-y-4 text-center">
                  <Crown size={36} className="mx-auto text-amber-400 animate-bounce" />
                  <h5 className="text-base font-black text-white">Vous bénéficiez des privilèges VIP maximums !</h5>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    -20% de réduction immédiate sur tous les articles, accès prioritaire aux drops limités FHT et support client VIP direct.
                  </p>
                  <button
                    onClick={handleCancelSubscription}
                    className="px-5 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase cursor-pointer hover:bg-rose-500/30 transition-all"
                  >
                    Résilier l'abonnement
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 uppercase">Mensuel</span>
                      <h5 className="text-lg font-black text-white">VIP Standard</h5>
                      <p className="text-2xl font-black font-mono text-[#00E5FF]">5 000 FCFA <span className="text-xs text-slate-400 font-normal">/ mois</span></p>
                      <ul className="space-y-2 text-xs text-slate-300 pt-2">
                        <li className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> -20% sur tout le catalogue</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Accès aux ventes privées</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Support prioritaire</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => handleSubscribe('vip_monthly')}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase cursor-pointer shadow-md hover:opacity-95"
                    >
                      Souscrire au Mensuel
                    </button>
                  </div>

                  <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/20 via-black/40 to-orange-500/20 border border-amber-500/40 space-y-4 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-black px-4 py-1 rounded-bl-xl uppercase">
                      Le plus populaire 👑
                    </div>
                    <div className="space-y-3">
                      <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase">À vie</span>
                      <h5 className="text-lg font-black text-white">VIP Lifetime Pass</h5>
                      <p className="text-2xl font-black font-mono text-amber-400">25 000 FCFA <span className="text-xs text-slate-400 font-normal">/ unique</span></p>
                      <ul className="space-y-2 text-xs text-slate-300 pt-2">
                        <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> -20% à vie sur tous les drops</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> Badge de fondateur exclusif</li>
                        <li className="flex items-center gap-2"><Check size={14} className="text-amber-400" /> Contribution directe FHT doublée</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => handleSubscribe('vip_lifetime')}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer shadow-lg hover:scale-[1.02] transition-all"
                    >
                      Obtenir le Pass Lifetime
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <ShieldCheck size={16} /> Politique, Retours & Sécurité Novakorax
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-[#00E5FF] font-bold text-xs">
                    <Truck size={16} /> Livraison Express
                  </div>
                  <p className="text-xs text-slate-300">Expédition sous 24 à 48h en zone urbaine, suivie en temps réel via l'IA Market.</p>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-[#FF7A00] font-bold text-xs">
                    <RefreshCcw size={16} /> Retours & Remboursements
                  </div>
                  <p className="text-xs text-slate-300">Retours gratuits sous 14 jours pour tout article non porté dans son emballage d'origine.</p>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <Lock size={16} /> Sécurité Cryptographique
                  </div>
                  <p className="text-xs text-slate-300">Transactions sécurisées et traçabilité inviolable des éditions limitées collector.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* --- BARRE DE LIENS EXTERNES & RÉSEAUX SOCIAUX --- */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-[#00E5FF]" />
            <span>Réseaux officiels & Site web du vendeur :</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold flex items-center gap-1.5 transition-all">
              Instagram <ExternalLink size={10} />
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold flex items-center gap-1.5 transition-all">
              TikTok <ExternalLink size={10} />
            </a>
            <a href="https://novakorax.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/30 text-[#00E5FF] font-bold flex items-center gap-1.5 transition-all">
              Site Officiel <ExternalLink size={10} />
            </a>
          </div>
        </div>

      </div>

      {/* --- MODALES --- */}
      {isKoraxModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0E244E] border border-cyan-500/50 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                <ShieldCheck size={16} /> Rapport Korax Score (Grade A+)
              </h4>
              <button onClick={() => setIsKoraxModalOpen(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
            </div>
            <div className="space-y-3 text-xs text-slate-300">
              <p>Indice de fiabilité calculé par l'IA Master en temps réel :</p>
              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-1 font-mono">
                <p>• Taux de livraison à temps : <span className="text-emerald-400">99.4%</span></p>
                <p>• Satisfaction client globale : <span className="text-cyan-400">4.9 / 5.0</span></p>
                <p>• Conformité des articles : <span className="text-emerald-400">100% Vérifiée</span></p>
              </div>
            </div>
            <button onClick={() => setIsKoraxModalOpen(false)} className="w-full py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase cursor-pointer">
              Fermer
            </button>
          </div>
        </div>
      )}

      {isFhtModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0E244E] border border-orange-500/50 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-orange-300 flex items-center gap-2">
                <Heart size={16} className="fill-current" /> Karma Solidaire FHT
              </h4>
              <button onClick={() => setIsFhtModalOpen(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
            </div>
            <div className="space-y-3 text-xs text-slate-300">
              <p>Chaque achat réalisé sur cette boutique alimente directement les campagnes de la <strong className="text-white">Heaven Terrence Foundation (FHT)</strong>.</p>
              <div className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-1 font-mono text-orange-300">
                <p>• Contribution automatique par commande : <span className="text-white">5%</span></p>
                <p>• Impact global 2026 : <span className="text-emerald-400">Campagnes de distribution en cours</span></p>
              </div>
            </div>
            <button onClick={() => setIsFhtModalOpen(false)} className="w-full py-2.5 rounded-xl bg-orange-500 text-slate-950 font-black text-xs uppercase cursor-pointer">
              Fermer
            </button>
          </div>
        </div>
      )}

      {selectedBlockchainItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-purple-500/50 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
                <Lock size={16} /> Registre d'Authenticité Blockchain
              </h4>
              <button onClick={() => setSelectedBlockchainItem(null)} className="text-slate-400 hover:text-white font-bold">✕</button>
            </div>
            <div className="space-y-3">
              <p className="text-xs text-slate-300">Article : <strong className="text-white">{selectedBlockchainItem.name}</strong></p>
              <div className="p-4 rounded-2xl bg-black/50 border border-white/10 font-mono text-[11px] text-purple-300 break-all space-y-1">
                <p>Statut : Authentifié & Infalsifiable 🟢</p>
                <p>Hash : {selectedBlockchainItem.blockchainHash}</p>
              </div>
            </div>
            <button onClick={() => setSelectedBlockchainItem(null)} className="w-full py-3 rounded-xl bg-purple-500 text-slate-950 font-black text-xs uppercase cursor-pointer">
              Fermer le certificat
            </button>
          </div>
        </div>
      )}

      {arProduct && (
        <ARVirtualFitting 
          product={arProduct}
          isOpen={true}
          onClose={() => setArProduct(null)}
          onAddToCart={(prod, size) => {
            onAddToCart && onAddToCart({ name: `${prod.name} (Taille ${size})`, price: prod.price, storeOrigin: storeName });
          }}
          isDarkMode={isDarkMode}
        />
      )}

      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-[#00E5FF]/40 text-white space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare size={20} className="text-[#00E5FF]" />
                <h4 className="text-sm font-black uppercase tracking-wider">Messagerie Directe - Vendeur</h4>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-white cursor-pointer text-sm font-bold">✕</button>
            </div>

            <div className="h-60 overflow-y-auto space-y-3 p-3 rounded-2xl bg-black/40 border border-white/10">
              {messagesList.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.sender === 'Vous' ? 'items-end' : 'items-start'}`}>
                  <span className="text-[9px] text-slate-400 mb-0.5">{m.sender} • {m.time}</span>
                  <div className={`p-3 rounded-2xl text-xs max-w-[80%] ${m.sender === 'Vous' ? 'bg-[#00E5FF] text-slate-950 font-medium' : 'bg-white/10 text-white'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="Posez votre question au vendeur..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
              />
              <button type="submit" className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer flex items-center gap-1 shadow-md">
                <Send size={14} /> Envoyer
              </button>
            </form>
          </div>
        </div>
      )}

      {isArModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-purple-500/50 text-white space-y-4 text-center">
            <Glasses size={40} className="mx-auto text-purple-400 animate-pulse" />
            <h4 className="text-lg font-black uppercase tracking-wider">Showroom Virtuel AR / 3D</h4>
            <p className="text-xs text-slate-300">Calibrage de l'espace 3D en cours via les algorithmes de vision Novakorax...</p>
            <button onClick={() => setIsArModalOpen(false)} className="px-6 py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black text-xs uppercase cursor-pointer">
              Quitter le Showroom
            </button>
          </div>
        </div>
      )}

      {isLiveActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl p-6 rounded-3xl bg-[#0A1F44] border border-[#FF7A00]/60 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <h4 className="text-sm font-black uppercase tracking-wider text-[#FF7A00]">🔴 Live Shopping en Direct</h4>
              </div>
              <button onClick={() => setIsLiveActive(false)} className="text-slate-400 hover:text-white cursor-pointer font-bold">✕</button>
            </div>
            <div className="aspect-video w-full rounded-2xl bg-black border border-white/10 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <Video size={48} className="text-[#FF7A00] animate-bounce" />
              <p className="text-xs text-slate-300">Diffusion en direct de l'atelier Novakorax & présentation du Drop FHT.</p>
            </div>
            <button onClick={() => setIsLiveActive(false)} className="w-full py-3 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer">
              Fermer le Live
            </button>
          </div>
        </div>
      )}

      {/* --- BAS DE PAGE DÉDIÉ : MARKETPLACE, SÉQUESTRE & GUIDE D'ACHAT --- */}
      <div className="p-4 sm:p-8 pt-6 border-t border-white/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-black/40 border border-white/10">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
              🛍️ Marketplace Novakorax • Protection Séquestre & Achats Dégressifs
            </h4>
            <p className="text-[11px] text-slate-400">
              Paiement bloqué jusqu'à livraison • -15% achats groupés • Authenticité NFC NTAG213 garantie.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap justify-end">
            <ContextualHelpDrawer
              spaceId="market"
              variant="button"
              buttonLabel="Ouvrir le Guide Achat"
              onOpenTermsModal={() => setIsTermsOpen(true)}
            />
            <button
              onClick={() => setIsTermsOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
            >
              Charte Acheteur & CGU
            </button>
          </div>
        </div>
      </div>

      {/* Modale de consultation des CGU & Charte Client */}
      <TermsAndConductModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialRole="customer"
      />
    </div>
  );
}