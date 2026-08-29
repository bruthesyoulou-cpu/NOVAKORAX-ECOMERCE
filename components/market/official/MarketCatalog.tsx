'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Heart, Eye, Sparkles, Star, ShieldCheck, RefreshCw, MessageSquare, Glasses, Check, AlertTriangle } from 'lucide-react';
import ShareSmartCartModal from '../shared/ShareSmartCartModal';
import ShopInfoModal from '../shared/ShopInfoModal';
import SearchMarketBar from '@/components/market/shared/SearchMarketBar';
import { usePlatformModuleControl } from '@/hooks/usePlatformModuleControl';
import AppErrorBoundary, { ARFallbackView } from '@/components/ui/AppErrorBoundary';
import SkeletonLoader from '@/components/ui/SkeletonLoader';
import { triggerHaptic } from '@/utils/haptic';

import ImageZoomLens from '../amazon/ImageZoomLens';
import DeliveryCountdownBadge from '../amazon/DeliveryCountdownBadge';
import FrequentlyBoughtTogether from '../amazon/FrequentlyBoughtTogether';
import StickyBuyBox from '../amazon/StickyBuyBox';
import OneClickBuyButton from '../amazon/OneClickBuyButton';

type Product = {
  id: string;
  name: string;
  price: number;
  store: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO';
  vendorName: string;
  category: string;
  image: string;
  stock: number;
  description: string;
  features: string[];
  rating: number;
  reviewsCount: number;
  sales: string;
  minKoraxScore?: number;
  isPrototype?: boolean;
  karmaVotes?: number;
  preorderTarget?: number;
  preordersCount?: number;
};

type MarketCatalogProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
};

export default function MarketCatalog({ isDarkMode, onAddToCart }: MarketCatalogProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'official' | 'pro' | 'launchpad'>('all');
  const [arModalOpen, setArModalOpen] = useState<boolean>(false);
  
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColor, setSelectedColor] = useState<string>('Noir');

  useEffect(() => {
    if (selectedProduct) {
      const sizes = selectedProduct.id === 'prod-1' ? ['S', 'M', 'L', 'XL'] : selectedProduct.id === 'prod-2' ? ['M', 'L', 'XL'] : ['Unique'];
      const colors = selectedProduct.id === 'prod-1' ? ['Cyan', 'Noir'] : selectedProduct.id === 'prod-2' ? ['Gris', 'Noir'] : ['Noir', 'Blanc'];
      setSelectedSize(sizes[0]);
      setSelectedColor(colors[0]);
    }
  }, [selectedProduct]);
  const { isModuleActive } = usePlatformModuleControl();
  const [comparisonModal, setComparisonModal] = useState<boolean>(false);
  const [isSmartCartOpen, setIsSmartCartOpen] = useState<boolean>(false);
  const [cartItemsCount, setCartItemsCount] = useState<number>(0);
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [isShopModalOpen, setIsShopModalOpen] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const loadCartCount = () => {
      const savedCart = localStorage.getItem('novakorax_user_cart');
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart);
          const count = parsed.reduce((acc: number, item: any) => acc + item.quantity, 0);
          setCartItemsCount(count);
        } catch (e) {
          console.error("Erreur de comptage du panier", e);
        }
      } else {
        setCartItemsCount(3); // Mockup initial
      }
    };

    loadCartCount();

    window.addEventListener('novakorax_cart_updated', loadCartCount);
    return () => {
      window.removeEventListener('novakorax_cart_updated', loadCartCount);
    };
  }, []);

  // État local pour suivre les vendeurs (Profil Vendeur & Suivi)
  const [followedVendors, setFollowedVendors] = useState<{ [key: string]: boolean }>({});

  const toggleFollow = (vendorName: string) => {
    setFollowedVendors(prev => {
      const newState = { ...prev, [vendorName]: !prev[vendorName] };
      if (newState[vendorName]) {
        toast.success(`Vous suivez désormais le vendeur ${vendorName} ! 🔔`);
      } else {
        toast.info(`Vous ne suivez plus ${vendorName}.`);
      }
      return newState;
    });
  };

  // Catalogue enrichi avec séparation stricte Officiel / Pro
  const products: Product[] = [
    {
      id: 'prod-1',
      name: 'Hoodie Oversize Cyberpunk Cyan',
      price: 95000,
      store: 'Boutique Officielle NOVAKORAX',
      vendorName: 'Novakorax Official Flagship',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
      stock: 14,
      description: 'Conçu pour l’avant-garde urbaine, ce hoodie intègre un tissu technique respirant et des finitions lumineuses haute durabilité.',
      features: ['100% Coton Organique', 'Coupe Oversize futuriste', 'Résistant à l’eau'],
      rating: 4.9,
      reviewsCount: 38,
      sales: '124 ventes',
      minKoraxScore: 620
    },
    {
      id: 'prod-2',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      store: 'Boutique NOVAKORAX PRO',
      vendorName: 'CyberStreet Wear Pro',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
      stock: 8,
      description: 'Veste technique validée par la gouvernance IA Master. Isolation thermique avancée pour toutes vos sessions nocturnes.',
      features: ['Poches multiples sécurisées', 'Doublure thermique', 'Design certifié Pro'],
      rating: 4.7,
      reviewsCount: 21,
      sales: '85 ventes'
    },
    {
      id: 'prod-3',
      name: 'Casquette Snapback Novakorax X',
      price: 25000,
      store: 'Boutique Officielle NOVAKORAX',
      vendorName: 'Heaven Terrence Foundation',
      category: 'accessoire',
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
      stock: 30,
      description: 'L’accessoire indispensable pour parfaire votre style streetwear avec le sceau officiel de la marque.',
      features: ['Ajustable', 'Broderie 3D haute densité', 'Anti-UV'],
      rating: 4.8,
      reviewsCount: 52,
      sales: '210 ventes'
    },
    {
      id: 'proto-1',
      name: "Veste Holographique 'Nebula X'",
      price: 52000,
      store: 'Boutique Officielle NOVAKORAX',
      vendorName: 'Novakorax Official Flagship',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
      stock: 0,
      description: 'Prototype en phase de vote Karma. Tissu holographique auto-réchauffant.',
      features: ['Holographique', 'Auto-réchauffant'],
      rating: 5.0,
      reviewsCount: 0,
      sales: '0 précommandes',
      isPrototype: true,
      karmaVotes: 420,
      preorderTarget: 50,
      preordersCount: 38
    },
    {
      id: 'proto-2',
      name: 'Sneakers Streetwear Bio-Matrix',
      price: 65000,
      store: 'Boutique NOVAKORAX PRO',
      vendorName: 'CyberStreet Wear Pro',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      stock: 0,
      description: 'Prototype financé à 84%. Sneakers à semelle imprimée en 3D.',
      features: ['Impression 3D', 'Bio-dégradable'],
      rating: 4.8,
      reviewsCount: 0,
      sales: '0 précommandes',
      isPrototype: true,
      karmaVotes: 890,
      preorderTarget: 100,
      preordersCount: 84
    }
  ];

  useEffect(() => {
    const loadFavs = () => {
      const savedFavs = localStorage.getItem('novakorax_user_favorites');
      if (savedFavs) {
        try {
          const parsed = JSON.parse(savedFavs);
          setFavorites(parsed.map((p: any) => p.id));
        } catch (e) {}
      }
    };
    loadFavs();
    window.addEventListener('novakorax_favorites_updated', loadFavs);
    return () => window.removeEventListener('novakorax_favorites_updated', loadFavs);
  }, []);

  const toggleFavorite = (product: Product) => {
    const savedFavs = localStorage.getItem('novakorax_user_favorites');
    let currentFavs: any[] = [];
    if (savedFavs) {
      try {
        currentFavs = JSON.parse(savedFavs);
      } catch (e) {}
    }

    const isAlreadyFav = currentFavs.some(item => item.id === product.id || item.name === product.name);
    let updatedFavs: any[];

    if (isAlreadyFav) {
      updatedFavs = currentFavs.filter(item => item.id !== product.id && item.name !== product.name);
      setFavorites(favorites.filter(id => id !== product.id));
      toast.error(`💔 "${product.name}" retiré de vos favoris.`);
    } else {
      const newFavItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        storeOrigin: product.store,
        category: product.category,
        solidaire: true
      };
      updatedFavs = [...currentFavs, newFavItem];
      setFavorites([...favorites, product.id]);
      toast.success(`❤️ "${product.name}" sauvegardé dans vos Favoris & synchronisé dans le Panier Intelligent !`);
    }

    localStorage.setItem('novakorax_user_favorites', JSON.stringify(updatedFavs));
    window.dispatchEvent(new Event('novakorax_favorites_updated'));
    window.dispatchEvent(new Event('storage'));
  };

  const handleAddAction = (product: Product) => {
    if (onAddToCart) {
      onAddToCart({ name: product.name, price: product.price, storeOrigin: product.store });
    } else {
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

      const existing = cart.find(item => item.name === product.name);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: `cart-${Date.now()}`,
          name: product.name,
          price: product.price,
          quantity: 1,
          storeOrigin: product.store,
          category: product.category
        });
      }

      localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
      triggerHaptic(30);

      toast.success(`✨ "${product.name}" ajouté au Panier IA !`);
      setIsSmartCartOpen(true);
    }
  };

  // Filtrage strict par onglet pour éviter que les pro ne se mélangent dans l'officiel
  const filteredProducts = products.filter(p => {
    if (activeTab === 'official') return p.store === 'Boutique Officielle NOVAKORAX' && !p.isPrototype;
    if (activeTab === 'pro') return p.store === 'Boutique NOVAKORAX PRO' && !p.isPrototype;
    if (activeTab === 'launchpad') return !!p.isPrototype;
    return !p.isPrototype;
  });

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      <SearchMarketBar 
        isDarkMode={isDarkMode} 
        onSelectShop={(shopId) => {
          setSelectedShopId(shopId);
          setIsShopModalOpen(true);
        }} 
      />
      
      {/* Filtres de catégories / boutiques */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-black/40 border border-white/10">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              activeTab === 'all' ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tous les Produits ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('official')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              activeTab === 'official' ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Officiel Novakorax
          </button>
          <button
            onClick={() => setActiveTab('pro')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              activeTab === 'pro' ? 'bg-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pro Vendeurs
          </button>
          <button
            onClick={() => {
              setActiveTab('launchpad');
              toast.info("Affichage : Launchpad & Prochains Drops");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              activeTab === 'launchpad' ? 'bg-purple-500 text-slate-950 shadow-[0_0_15px_rgba(168,85,247,0.4)] border border-purple-400/40' : 'text-slate-400 hover:text-white'
            }`}
          >
            🔮 Prochains Drops (Vote)
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Bouton Panier Collaboratif ultra-visible */}
          <button
            onClick={() => setIsSmartCartOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-black uppercase bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:scale-105 transition-all border border-white/10"
          >
            <ShoppingBag size={14} />
            <span>Panier Collaboratif ({cartItemsCount})</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
            <ShieldCheck size={14} /> IA Master & IA Market Actives
          </div>
        </div>
      </div>

      {/* Grille des articles filtrés */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <SkeletonLoader variant="market-card" count={6} />
        ) : (
          filteredProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            const isFollowing = followedVendors[product.vendorName] || false;

            return (
              <div key={product.id} className="group p-4 rounded-3xl bg-black/60 border border-white/10 hover:border-[#00E5FF]/50 transition-all shadow-xl flex flex-col justify-between space-y-4 relative overflow-hidden">
                
                {/* Badge boutique & Favori */}
                <div className="absolute top-6 left-6 z-10 flex items-center justify-between right-6 pointer-events-none">
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono font-bold backdrop-blur-md border uppercase pointer-events-auto ${
                    product.store.includes('PRO') 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                      : 'bg-black/80 text-[#00E5FF] border-white/10'
                  }`}>
                    {product.store.includes('PRO') ? 'PRO VENDEUR' : 'OFFICIEL'}
                  </span>
                  <button
                    onClick={() => toggleFavorite(product)}
                    className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer pointer-events-auto ${
                      isFav ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]' : 'bg-black/60 text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {/* Image du produit avec zoom au survol */}
                <div className="relative w-full h-52 rounded-2xl overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(product)}>
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                </div>

                {/* Informations du produit */}
                <div className="space-y-2 cursor-pointer" onClick={() => setSelectedProduct(product)}>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-amber-400 font-bold"><Star size={12} fill="currentColor" /> {product.rating} ({product.reviewsCount})</span>
                    <span className="text-emerald-400 font-mono text-[10px]">Stock : {product.stock}</span>
                  </div>

                  <h4 className="text-sm font-black text-white hover:text-[#00E5FF] transition-colors">{product.name}</h4>
                  <div className="text-[10px] text-cyan-400 font-bold bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-500/20 inline-block w-fit">
                    🏷️ Puce NFC & Certificat Numérique Inclus
                  </div>
                  <p className="text-base font-mono font-black text-[#FF7A00]">{product.price.toLocaleString()} FCFA</p>
                </div>

                {/* --- CARTE PROFIL VENDEUR & BOUTON SUIVRE INTÉGRÉS --- */}
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      // Associe un id démo pour le mock ou permet d'interroger Supabase
                      setSelectedShopId(product.id === 'prod-1' ? 'demo-shop-official' : 'demo-shop-pro');
                      setIsShopModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 overflow-hidden text-left hover:opacity-80 transition-all cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black text-xs shrink-0">
                      {product.vendorName.charAt(0)}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-bold text-white hover:underline truncate">{product.vendorName}</p>
                      <div className="flex items-center gap-1 text-[9px] text-slate-400 font-mono">
                        <span>{product.sales}</span>
                      </div>
                    </div>
                  </button>

                  {/* Bouton Suivre le vendeur */}
                  <button
                    onClick={() => toggleFollow(product.vendorName)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                      isFollowing
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                        : 'bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/30'
                    }`}
                  >
                    {isFollowing ? '✓ Suivi' : '+ Suivre'}
                  </button>
                </div>

                {/* Actions rapides ou Vote/Précommande si prototype */}
                {product.isPrototype ? (
                  <div className="space-y-3 pt-2 border-t border-white/10 w-full">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                      <span>Votes : {product.karmaVotes} Karma</span>
                      <span>Précom. : {product.preordersCount} / {product.preorderTarget}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400" style={{ width: `${Math.round(((product.preordersCount ?? 0) / (product.preorderTarget ?? 1)) * 100)}%` }} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          toast.success(`🗳️ +10 Karma attribués à "${product.name}" !`);
                        }}
                        className="py-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold hover:bg-purple-500/30 cursor-pointer"
                      >
                        Voter avec 10 Karma
                      </button>
                      <button
                        onClick={() => {
                          toast.success(`📦 Précommande de "${product.name}" validée (-20% garanti) !`);
                        }}
                        className="py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 text-[10px] font-black uppercase cursor-pointer"
                      >
                        Précommander
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Eye size={14} /> Détails
                    </button>

                    {product.minKoraxScore && product.minKoraxScore >= 600 ? (
                      <button
                        onClick={() => {
                          toast.success(`🎲 Inscription au Tirage au sort (Raffle) enregistrée pour ${product.name} ! (Score Korax requis : ${product.minKoraxScore})`);
                        }}
                        className="py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-[10px] uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                      >
                        🎲 Participer au Tirage (Raffle)
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAddAction(product)}
                        className="py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                      >
                        <ShoppingBag size={14} /> Panier
                      </button>
                    )}
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* --- BANDEAU DÉDIÉ PANIER INTELLIGENT & COLLABORATIF (SANS CHEVAUCHEMENT) --- */}
      <div className="mt-8 mb-6 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#00E5FF]/10 via-[#FF7A00]/10 to-black/60 border border-white/15 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(0,229,255,0.4)] shrink-0">
            <ShoppingBag size={24} />
          </div>
          <div className="space-y-0.5 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
              <h4 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
                Panier Intelligent IA & Achats Groupés
              </h4>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                -15% Réduction Groupée
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Cumulez vos articles en toute liberté ou validez votre commande solo avec protection séquestre.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-center sm:justify-end">
          <button
            onClick={() => setIsSmartCartOpen(true)}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(0,229,255,0.5)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-3 border border-white/20"
          >
            <ShoppingBag size={18} />
            <span>Ouvrir Mon Panier IA</span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-950 text-[#00E5FF] text-xs font-mono font-bold">
              {cartItemsCount}
            </span>
          </button>
        </div>
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-xs font-mono">
          Aucun produit disponible dans cette catégorie pour le moment.
        </div>
      )}

      {/* --- PAGE DE DÉTAIL / MODALE PRODUIT AVANCÉE --- */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div ref={modalScrollRef} className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl bg-[#0E244E] border border-[#00E5FF]/40 text-white space-y-6 shadow-2xl relative">
            
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-all"
            >
              ✕
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <ImageZoomLens imageUrl={selectedProduct.image} alt={selectedProduct.name} />
                
                <button
                  onClick={() => {
                    if (!isModuleActive('ar_virtual_fitting')) {
                      toast.error("👓 L'essai virtuel AR est temporairement indisponible.");
                    } else {
                      setArModalOpen(true);
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-purple-500/30 transition-all cursor-pointer"
                >
                  <Glasses size={16} /> Essai Virtuel AR / VR en direct
                </button>
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase bg-black/40 px-3 py-1 rounded-full border border-white/10">
                    {selectedProduct.store} • Vendeur : {selectedProduct.vendorName}
                  </span>
                  <h3 className="text-xl font-black">{selectedProduct.name}</h3>
                  <div className="text-[10px] text-cyan-400 font-bold bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-500/20 inline-block w-fit">
                    🏷️ Puce NFC & Certificat Numérique Inclus
                  </div>
                  <p className="text-xl font-mono font-black text-[#FF7A00]">{selectedProduct.price.toLocaleString()} FCFA</p>
                  <div className="py-1">
                    <DeliveryCountdownBadge />
                  </div>
                  
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedProduct.description}</p>

                  <div className="space-y-1.5 pt-2">
                    <h5 className="text-xs font-bold text-slate-400 uppercase">Caractéristiques techniques :</h5>
                    <ul className="space-y-1">
                      {selectedProduct.features.map((feat, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <Check size={12} className="text-emerald-400" /> {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Sélecteurs de variantes (Tailles et Couleurs) */}
                  <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-white/10">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400">Taille</label>
                      <div className="flex flex-wrap gap-1.5">
                        {(selectedProduct.id === 'prod-1' ? ['S', 'M', 'L', 'XL'] : selectedProduct.id === 'prod-2' ? ['M', 'L', 'XL'] : ['Unique']).map((sz) => (
                          <button
                            key={sz}
                            onClick={() => setSelectedSize(sz)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                              selectedSize === sz ? 'bg-[#00E5FF] text-slate-950 border-[#00E5FF]' : 'bg-black/40 text-slate-300 border-white/10 hover:text-white'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400">Couleur</label>
                      <div className="flex flex-wrap gap-1.5">
                        {(selectedProduct.id === 'prod-1' ? ['Cyan', 'Noir'] : selectedProduct.id === 'prod-2' ? ['Gris', 'Noir'] : ['Noir', 'Blanc']).map((cl) => (
                          <button
                            key={cl}
                            onClick={() => setSelectedColor(cl)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                              selectedColor === cl ? 'bg-[#00E5FF] text-slate-950 border-[#00E5FF]' : 'bg-black/40 text-slate-300 border-white/10 hover:text-white'
                            }`}
                          >
                            {cl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                <div className="space-y-2 pt-4 border-t border-white/10">
                  {selectedProduct.isPrototype ? (
                    <div className="space-y-3 w-full">
                      <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
                        <span>Votes : {selectedProduct.karmaVotes} Karma</span>
                        <span>Précom. : {selectedProduct.preordersCount} / {selectedProduct.preorderTarget}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400" style={{ width: `${Math.round(((selectedProduct.preordersCount ?? 0) / (selectedProduct.preorderTarget ?? 1)) * 100)}%` }} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            toast.success(`🗳️ +10 Karma attribués à "${selectedProduct.name}" !`);
                            setSelectedProduct(null);
                          }}
                          className="py-3 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold hover:bg-purple-500/30 cursor-pointer"
                        >
                          Voter avec 10 Karma
                        </button>
                        <button
                          onClick={() => {
                            toast.success(`📦 Précommande de "${selectedProduct.name}" validée (-20% garanti) !`);
                            setSelectedProduct(null);
                          }}
                          className="py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 text-xs font-black uppercase cursor-pointer"
                        >
                          Précommander
                        </button>
                      </div>
                    </div>
                  ) : selectedProduct.minKoraxScore && selectedProduct.minKoraxScore >= 600 ? (
                    <div className="space-y-3 w-full animate-fadeIn">
                      <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs">
                        🤖 <strong>Raffle Anti-Bots Active</strong> : Ce drop exclusif est attribué par tirage au sort. Score Korax minimum requis de <strong>{selectedProduct.minKoraxScore}</strong>.
                      </div>
                      <button
                        onClick={() => {
                          toast.success(`🎲 Inscription au Tirage au sort (Raffle) validée ! Votre ticket VRF sécurisé a été généré.`);
                          setSelectedProduct(null);
                        }}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                      >
                        🎲 Participer au Tirage (Raffle)
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 items-center">
                        <button
                          onClick={() => setComparisonModal(true)}
                          className="py-3 h-[46px] rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw size={14} /> Comparer IA
                        </button>
                        <OneClickBuyButton
                          productId={selectedProduct.id}
                          size={selectedSize}
                          color={selectedColor}
                          price={selectedProduct.price}
                          isDarkMode={isDarkMode}
                          onSuccess={() => setSelectedProduct(null)}
                        />
                      </div>

                      <button
                        onClick={() => {
                          handleAddAction(selectedProduct);
                          setSelectedProduct(null);
                        }}
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShoppingBag size={16} /> Ajouter au Panier Intelligent
                      </button>
                    </>
                  )}
                </div>

                {/* Module Fréquemment Achetés Ensemble */}
                <div className="pt-4 border-t border-white/10">
                  <FrequentlyBoughtTogether
                    currentProduct={{
                      id: selectedProduct.id,
                      name: selectedProduct.name,
                      price: selectedProduct.price,
                      image: selectedProduct.image,
                      store: selectedProduct.store
                    }}
                    isDarkMode={isDarkMode}
                    onAddToCartSuccess={() => setSelectedProduct(null)}
                  />
                </div>

              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MessageSquare size={14} className="text-[#00E5FF]" /> Avis Clients (Modérés par IA Master)
                </h5>
                <span className="text-[10px] text-emerald-400 font-mono">100% Vérifiés</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Dominique K.</span>
                  <span className="text-[10px] text-amber-400 font-bold">⭐⭐⭐⭐⭐</span>
                </div>
                <p className="text-xs text-slate-300">Qualité incroyable, livraison rapide et conforme à la description IA.</p>
              </div>
            </div>

            {/* Boîte d'Achat Flottante Persistante */}
            <StickyBuyBox
              product={{
                id: selectedProduct.id,
                name: selectedProduct.name,
                price: selectedProduct.price,
                image: selectedProduct.image,
                store: selectedProduct.store
              }}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              sizes={selectedProduct.id === 'prod-1' ? ['S', 'M', 'L', 'XL'] : selectedProduct.id === 'prod-2' ? ['M', 'L', 'XL'] : ['Unique']}
              colors={selectedProduct.id === 'prod-1' ? ['Cyan', 'Noir'] : selectedProduct.id === 'prod-2' ? ['Gris', 'Noir'] : ['Noir', 'Blanc']}
              isDarkMode={isDarkMode}
              onAddToCart={() => {
                handleAddAction(selectedProduct);
                setSelectedProduct(null);
              }}
              scrollContainerRef={modalScrollRef}
            />

          </div>
        </div>
      )}

      {/* --- MODALE ESSAI VIRTUEL AR/VR --- */}
      {arModalOpen && (
        <AppErrorBoundary fallback={<ARFallbackView />}>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
            <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-purple-500/50 text-white space-y-4 text-center">
              <Glasses size={40} className="mx-auto text-purple-400 animate-pulse" />
              <h4 className="text-lg font-black uppercase tracking-wider">Simulation AR / VR Active</h4>
              <p className="text-xs text-slate-300">Calibrage de l'espace 3D en cours via les algorithmes de vision Novakorax...</p>
              <div className="p-6 rounded-2xl bg-black/60 border border-white/10 text-xs text-purple-300 font-mono">
                [ Caméra active - Modélisation du produit en surimpression ]
              </div>
              <button
                onClick={() => setArModalOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black text-xs uppercase cursor-pointer hover:opacity-90"
              >
                Fermer la simulation
              </button>
            </div>
          </div>
        </AppErrorBoundary>
      )}

      {/* --- MODALE COMPARATEUR INTELLIGENT IA --- */}
      {comparisonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-[#00E5FF]/50 text-white space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <RefreshCw size={16} className="text-[#00E5FF]" /> Comparaison Intelligente IA
              </h4>
              <button onClick={() => setComparisonModal(false)} className="text-xs text-slate-400 hover:text-white">✕</button>
            </div>
            <p className="text-xs text-slate-300">L'IA Master a analysé les articles similaires disponibles sur le marché :</p>
            
            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span>Rapport Qualité / Prix</span>
                <span className="text-emerald-400 font-bold">98% Optimal</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span>Indice de durabilité</span>
                <span className="text-[#00E5FF] font-bold">Grade A+</span>
              </div>
            </div>

            <button
              onClick={() => setComparisonModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}

      {/* Modale du Panier Intelligent Partagé */}
      <ShareSmartCartModal 
        isOpen={isSmartCartOpen} 
        onClose={() => setIsSmartCartOpen(false)} 
        isDarkMode={isDarkMode} 
      />

      {/* FICHE BOUTIQUE DÉTAILLÉE MODALE */}
      <ShopInfoModal
        shopId={selectedShopId}
        isOpen={isShopModalOpen}
        onClose={() => setIsShopModalOpen(false)}
      />
    </div>
  );
}