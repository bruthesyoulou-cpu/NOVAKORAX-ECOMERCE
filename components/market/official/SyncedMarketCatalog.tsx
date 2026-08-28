'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ShoppingBag, Star, CheckCircle2, ShieldCheck, Heart, RefreshCw, 
  Sparkles, Flame, HelpCircle, Layers, Grid, Award
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import ShopInfoModal from '@/components/market/shared/ShopInfoModal';
import { useDropInventorySync } from '@/hooks/useDropInventorySync';
import { useStockSync } from '@/hooks/useStockSync';

type SyncedMarketCatalogProps = {
  isDarkMode: boolean;
};

// =========================================================================
// 📦 COMPOSANT ENFANT : CARTE PRODUIT SYNCHRONISÉE EN DIRECT
// =========================================================================
type ProductCardProps = {
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    description: string;
    extraField: string;
    store: string;
    shopId: string;
    imageUrl?: string;
    isCollector: boolean;
    blockchainHash?: string;
  };
  isDarkMode: boolean;
  onSelectShop: (shopId: string) => void;
  onAddToCart: (name: string, price: number) => void;
};

function SyncedProductCard({ product, isDarkMode, onSelectShop, onAddToCart }: ProductCardProps) {
  // Déterminer dynamiquement le type de synchronisation de stock
  // - useDropInventorySync (Broadcast temps réel haute échelle) pour les articles collector / drops
  // - useStockSync (CDC Postgres direct sur la table) pour les articles standards
  const liveStock = product.isCollector
    ? useDropInventorySync(product.id, product.stock)
    : useStockSync(product.id, product.stock);

  // Définir un stock maximum arbitraire pour la jauge visuelle
  const maxStock = Math.max(product.stock, 25);
  const stockPercentage = Math.min((liveStock / maxStock) * 100, 100);

  // Niveau d'urgence du stock
  const isUrgent = liveStock > 0 && liveStock <= 5;

  return (
    <div 
      className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 backdrop-blur-xl transition-all hover:scale-[1.02] ${
        isDarkMode 
          ? 'bg-[#0E244E]/80 border-white/10 hover:border-[#00E5FF]' 
          : 'bg-white border-slate-200 hover:border-[#00E5FF]'
      } relative overflow-hidden`}
    >
      {/* Badge Temps Réel Clignotant */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {product.isCollector ? (
          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30 flex items-center gap-1 animate-pulse">
            <Flame size={8} className="text-purple-400" /> Drop Broadcast
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black bg-cyan-500/10 text-cyan-300 uppercase border border-cyan-500/30 flex items-center gap-1">
            <RefreshCw size={8} className="text-cyan-400 animate-spin" /> CDC Postgres
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              if (product.shopId) {
                onSelectShop(product.shopId);
              } else {
                onSelectShop('demo-shop');
              }
            }}
            className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] hover:bg-[#FF7A00]/30 transition-all uppercase border border-[#FF7A00]/30 max-w-[150px] truncate cursor-pointer text-left"
          >
            {product.store}
          </button>
          
          <span className={`text-xs font-mono font-bold ${liveStock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            Stock : {liveStock}
          </span>
        </div>

        {product.imageUrl && (
          <div className="h-32 w-full rounded-2xl overflow-hidden bg-black/20 border border-white/5 relative">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            {isUrgent && (
              <div className="absolute inset-0 bg-red-600/10 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
                <span className="bg-red-600 text-white font-black text-[9px] px-2 py-1 rounded-lg uppercase tracking-wider animate-bounce">
                  ⚡ Stock Critique ⚡
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <h4 className="text-base font-black text-white">{product.name}</h4>
          {product.isCollector && (
            <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30 shrink-0">
              Collector
            </span>
          )}
        </div>
        
        <p className="text-xs text-slate-300 line-clamp-3">{product.description}</p>
        <p className="text-[10px] text-cyan-300 font-mono">⚡ {product.extraField}</p>
        
        {product.blockchainHash && (
          <p className="text-[9px] text-purple-300 font-mono truncate" title={product.blockchainHash}>
            🔗 FHT : {product.blockchainHash}
          </p>
        )}

        {/* =========================================================================
            📊 JAUGE DE STOCK INTERACTIVE ANTI-SURVENTE
           ========================================================================= */}
        {liveStock > 0 ? (
          <div className="space-y-1 pt-2">
            <div className="flex items-center justify-between text-[9px] font-mono">
              <span className="text-slate-400">Jauge de disponibilité :</span>
              <span className={isUrgent ? 'text-rose-400 font-black animate-pulse' : 'text-slate-300'}>
                {liveStock} restants ({Math.round(stockPercentage)}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-white/5">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  isUrgent 
                    ? 'bg-gradient-to-r from-rose-500 to-amber-500 animate-pulse' 
                    : 'bg-gradient-to-r from-emerald-400 to-[#00E5FF]'
                }`}
                style={{ width: `${stockPercentage}%` }}
              />
            </div>
            {isUrgent && (
              <p className="text-[9px] text-rose-400 font-bold animate-pulse">
                ⚠️ Attention : Plus que {liveStock} exemplaires disponibles avant rupture !
              </p>
            )}
          </div>
        ) : (
          <div className="pt-2">
            <div className="py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
              <p className="text-[10px] text-rose-400 font-black uppercase tracking-wider">
                🛑 Rupture de Stock
              </p>
              <p className="text-[8px] text-slate-400 mt-0.5">
                Verrouillage anti-survente actif. Réassort en cours.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-lg font-black font-mono text-[#00E5FF]">{product.price.toLocaleString()} FCFA</span>
          <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
            <Star size={14} className="fill-current" /> 4.9
          </div>
        </div>

        <button
          onClick={() => onAddToCart(product.name, product.price)}
          disabled={liveStock <= 0}
          className={`w-full py-2.5 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
            liveStock > 0 
              ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] hover:opacity-95' 
              : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
          }`}
        >
          <ShoppingBag size={14} /> {liveStock > 0 ? "Ajouter au Panier" : "Rupture de stock"}
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// 🏛️ COMPOSANT PRINCIPAL : SYNCED MARKET CATALOG
// =========================================================================
export default function SyncedMarketCatalog({ isDarkMode }: SyncedMarketCatalogProps) {
  const [syncedProducts, setSyncedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(true);
  
  // États de la fiche boutique détaillée
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [isShopModalOpen, setIsShopModalOpen] = useState<boolean>(false);

  // --- NOUVEAUX ÉTATS POUR LES FILTRES ---
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterCollector, setFilterCollector] = useState<boolean>(false);
  const [priceRange, setPriceRange] = useState<number>(100000);

  // Charger les produits et s'abonner au temps réel
  useEffect(() => {
    fetchPublishedProducts();

    // S'abonner aux modifications en temps réel sur la table products (CDC global)
    const channel = supabase
      .channel('realtime_published_products')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload) => {
          fetchPublishedProducts();
          if (payload.eventType === 'INSERT') {
            toast.success(`✨ Nouvel article en direct : "${payload.new.name}" !`);
          } else if (payload.eventType === 'UPDATE') {
            toast.info(`🔄 Article mis à jour : "${payload.new.name}"`);
          }
        }
      )
      .subscribe();

    const handleLocalProductChange = () => {
      fetchPublishedProducts();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('novakorax_product_created', handleLocalProductChange);
      window.addEventListener('storage', handleLocalProductChange);
    }

    return () => {
      supabase.removeChannel(channel);
      if (typeof window !== 'undefined') {
        window.removeEventListener('novakorax_product_created', handleLocalProductChange);
        window.removeEventListener('storage', handleLocalProductChange);
      }
    };
  }, []);

  const loadMockProducts = () => {
    setSyncedProducts([
      { id: '1', name: 'T-shirt Cyberpunk 2026', category: 'tshirt', price: 25000, stock: 12, description: '100% Coton bio, design futuriste exclusif.', extraField: 'Tailles : S, M, L, XL | Couleur : Noir Mat', store: 'Novakorax Official Store', isCollector: true, shopId: 'demo-shop' },
      { id: '2', name: 'Sneakers Korax Runner', category: 'shoes', price: 65000, stock: 5, description: 'Chaussures légères avec amorti intelligent.', extraField: 'Pointures : 40, 41, 42, 43 | Couleur : Blanc / Cyan', store: 'Novakorax Official Store', isCollector: false, shopId: 'demo-shop' },
      { id: '3', name: 'Veste Bomber Urban Pro', category: 'streetwear', price: 95000, stock: 2, description: 'Isolation thermique avancée pour sessions nocturnes.', extraField: 'Tailles : L, XL | Couleur : Vert Militaire', store: 'CyberStreet Wear Pro', isCollector: true, shopId: 'demo-shop' }
    ]);
  };

  const fetchPublishedProducts = async () => {
    setIsLoading(true);
    try {
      let combined: any[] = [];

      // 1. Charger depuis Supabase
      const { data } = await supabase
        .from('products')
        .select(`
          id,
          name,
          price,
          stock,
          description,
          status,
          sizes,
          colors,
          category,
          image_url,
          is_collector,
          blockchain_hash,
          shops!shop_id (
            id,
            name
          )
        `);

      if (data && data.length > 0) {
        combined = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          stock: p.stock,
          category: p.category || 'streetwear',
          description: p.description || 'Produit de qualité supérieure Novakorax.',
          extraField: (p.sizes || p.colors)
            ? `Tailles : ${p.sizes || 'Unique'} | Couleurs : ${p.colors || 'Unique'}`
            : (p.stock > 0 ? 'Disponible immédiatement' : 'Rupture temporaire'),
          store: p.shops?.name || 'Boutique Novakorax',
          shopId: p.shops?.id || '',
          imageUrl: p.image_url,
          isCollector: p.is_collector,
          blockchainHash: p.blockchain_hash
        }));
      }

      // 2. Charger les produits locaux ajoutés par les vendeurs
      if (typeof window !== 'undefined') {
        try {
          const localProds = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
          localProds.forEach((lp: any) => {
            if (!combined.some(p => p.id === lp.id || p.name === lp.name)) {
              combined.unshift({
                id: lp.id,
                name: lp.name,
                price: Number(lp.price),
                stock: lp.stock,
                category: lp.category || 'streetwear',
                description: lp.description || 'Produit publié par le vendeur',
                extraField: (lp.sizes || lp.colors)
                  ? `Tailles : ${lp.sizes || 'Unique'} | Couleurs : ${lp.colors || 'Unique'}`
                  : (lp.stock > 0 ? 'Disponible immédiatement' : 'Rupture temporaire'),
                store: lp.store || 'Boutique Vendeur Pro',
                shopId: lp.shop_id || '',
                imageUrl: lp.image_url,
                isCollector: false
              });
            }
          });
        } catch (_) {}
      }

      if (combined.length === 0) {
        loadMockProducts();
      } else {
        setSyncedProducts(combined);
      }
    } catch (e: any) {
      console.error("Erreur de récupération des produits:", e);
      loadMockProducts();
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = (productName: string, price: number) => {
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let currentCart = [];
    if (savedCart) {
      try {
        currentCart = JSON.parse(savedCart);
      } catch (err) {
        currentCart = [];
      }
    }

    const existing = currentCart.find((item: any) => item.name === productName);
    if (existing) {
      existing.quantity += 1;
    } else {
      currentCart.push({
        id: `prod-${Math.random().toString(36).substring(2, 6)}`,
        name: productName,
        price: price,
        quantity: 1,
        storeOrigin: 'Boutique Officielle NOVAKORAX'
      });
    }

    localStorage.setItem('novakorax_user_cart', JSON.stringify(currentCart));
    toast.success(`🛍️ "${productName}" (${price.toLocaleString()} FCFA) ajouté au Panier !`);
    window.dispatchEvent(new Event('novakorax_cart_updated'));
  };

  // --- FILTRAGE DYNAMIQUE ---
  const filteredProducts = syncedProducts.filter(p => {
    // 1. Filtrage par Catégorie
    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    // 2. Filtrage Collector (Uniquement les Drops en cours)
    if (filterCollector && !p.isCollector) return false;
    // 3. Filtrage par Prix
    if (p.price > priceRange) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* En-tête du catalogue */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wider text-white">Catalogue Synchronisé en Direct</h3>
          <p className="text-xs text-slate-400">Articles publiés et mis à jour par les marchands certifiés avec anti-survente.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border uppercase flex items-center gap-1.5 ${
            isSupabaseConfigured 
              ? 'bg-[#00E5FF]/20 text-cyan-300 border-[#00E5FF]/30' 
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}>
            <ShieldCheck size={14} /> {isSupabaseConfigured ? "Supabase Realtime Actif" : "Mode Démo"}
          </span>
          {isSupabaseConfigured && (
            <button 
              onClick={fetchPublishedProducts}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          🎛️ BARRE DE FILTRES AVANCÉE DU CATALOGUE SYNC
         ========================================================================= */}
      <div className="p-4 rounded-3xl bg-black/40 border border-white/15 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Catégories */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase font-black text-slate-400 font-mono tracking-wider flex items-center gap-1 mr-2">
              <Grid size={12} /> Catégories :
            </span>
            {[
              { id: 'all', label: 'Tous' },
              { id: 'streetwear', label: 'Streetwear' },
              { id: 'shoes', label: 'Shoes' },
              { id: 'tshirt', label: 'T-Shirts' },
              { id: 'accessoire', label: 'Accessoires' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#00E5FF] text-slate-950 font-black'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Filtre Collector / Drops */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300">
              <input
                type="checkbox"
                checked={filterCollector}
                onChange={(e) => setFilterCollector(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 bg-black text-[#00E5FF] focus:ring-[#00E5FF] cursor-pointer"
              />
              <span className="flex items-center gap-1 font-bold">
                <Award size={14} className="text-purple-400" /> Drops Collector Uniquement
              </span>
            </label>
          </div>
        </div>

        {/* Curseur de prix */}
        <div className="flex items-center gap-4 flex-wrap pt-2 border-t border-white/5">
          <div className="w-full sm:w-72 space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>Prix Max :</span>
              <span className="text-[#00E5FF] font-bold">{priceRange.toLocaleString()} FCFA</span>
            </div>
            <input
              type="range"
              min="10000"
              max="150000"
              step="5000"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
            />
          </div>
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-2">
            <span>• {filteredProducts.length} articles trouvés</span>
            {filterCollector && <span className="text-purple-300">(Drops actifs)</span>}
          </div>
        </div>
      </div>

      {/* Rendu du Catalogue */}
      {isLoading && syncedProducts.length === 0 ? (
        <div className="text-center py-12 text-xs text-slate-500 font-mono animate-pulse">
          Chargement du catalogue en direct...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-12 rounded-3xl bg-black/40 border border-white/5 text-slate-500 text-xs">
          Aucun produit ne correspond à vos critères de recherche dans le catalogue en direct.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredProducts.map((p) => (
            <SyncedProductCard
              key={p.id}
              product={p}
              isDarkMode={isDarkMode}
              onSelectShop={(shopId) => {
                setSelectedShopId(shopId);
                setIsShopModalOpen(true);
              }}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}

      {/* FICHE BOUTIQUE DÉTAILLÉE MODALE */}
      <ShopInfoModal 
        shopId={selectedShopId}
        isOpen={isShopModalOpen}
        onClose={() => setIsShopModalOpen(false)}
      />
    </div>
  );
}