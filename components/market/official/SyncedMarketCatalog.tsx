'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Star, CheckCircle2, ShieldCheck, Heart, RefreshCw } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import ShopInfoModal from '@/components/market/shared/ShopInfoModal';

type SyncedMarketCatalogProps = {
  isDarkMode: boolean;
};

export default function SyncedMarketCatalog({ isDarkMode }: SyncedMarketCatalogProps) {
  const [syncedProducts, setSyncedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(true);
  
  // États de la fiche boutique détaillée
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [isShopModalOpen, setIsShopModalOpen] = useState<boolean>(false);

  // Charger les produits et s'abonner au temps réel
  useEffect(() => {
    const hasKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== '';
    if (!hasKey) {
      setIsSupabaseConfigured(false);
      loadMockProducts();
    } else {
      fetchPublishedProducts();

      // S'abonner aux modifications en temps réel sur la table products
      const channel = supabase
        .channel('realtime_published_products')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          (payload) => {
            console.log('Changement détecté dans le catalogue:', payload);
            fetchPublishedProducts();
            
            // Notification visuelle
            if (payload.eventType === 'INSERT') {
              toast.success(`✨ Nouvel article en direct : "${payload.new.name}" !`);
            } else if (payload.eventType === 'UPDATE') {
              toast.info(`🔄 Article mis à jour : "${payload.new.name}"`);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, []);

  const loadMockProducts = () => {
    setSyncedProducts([
      { id: '1', name: 'T-shirt Cyberpunk 2026', category: 'tshirt', price: 25000, stock: 12, description: '100% Coton bio, design futuriste exclusif.', extraField: 'Tailles : S, M, L, XL | Couleur : Noir Mat', store: 'Novakorax Official Store' },
      { id: '2', name: 'Sneakers Korax Runner', category: 'shoes', price: 65000, stock: 5, description: 'Chaussures légères avec amorti intelligent.', extraField: 'Pointures : 40, 41, 42, 43 | Couleur : Blanc / Cyan', store: 'Novakorax Official Store' }
    ]);
  };

  const fetchPublishedProducts = async () => {
    setIsLoading(true);
    try {
      // Récupérer uniquement les articles publiés avec jointure sur la boutique
      const { data, error } = await supabase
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
          image_url,
          is_collector,
          blockchain_hash,
          shops!shop_id (
            id,
            name
          )
        `)
        .eq('status', 'published'); // RLS / Filtre strict (draft masqué)

      if (error) throw error;

      const formatted = (data || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: Number(p.price),
        stock: p.stock,
        description: p.description || 'Produit de qualité supérieure Novakorax.',
        extraField: (p.sizes || p.colors)
          ? `Tailles : ${p.sizes || 'Unique'} | Couleurs : ${p.colors || 'Unique'}`
          : (p.stock > 0 ? 'Disponible immédiatement' : 'Rupture temporaire'),
        store: p.shops?.name || 'Novakorax Flagship Store',
        shopId: p.shops?.id || '',
        imageUrl: p.image_url,
        isCollector: p.is_collector,
        blockchainHash: p.blockchain_hash
      }));

      setSyncedProducts(formatted);
    } catch (e: any) {
      console.error("Erreur de récupération des produits:", e);
      loadMockProducts();
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = (productName: string, price: number) => {
    // Récupérer le panier local actuel
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let currentCart = [];
    if (savedCart) {
      try {
        currentCart = JSON.parse(savedCart);
      } catch (err) {
        currentCart = [];
      }
    }

    // Ajouter ou incrémenter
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
    
    // Déclencheur de l'événement global
    window.dispatchEvent(new Event('novakorax_cart_updated'));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wider text-white">Catalogue Synchronisé en Direct</h3>
          <p className="text-xs text-slate-400">Articles publiés et mis à jour par les marchands certifiés.</p>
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
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
            >
              <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>

      {isLoading && syncedProducts.length === 0 ? (
        <div className="text-center py-12 text-xs text-slate-500 font-mono animate-pulse">
          Chargement du catalogue en direct...
        </div>
      ) : syncedProducts.length === 0 ? (
        <div className="text-center py-12 rounded-3xl bg-black/40 border border-white/5 text-slate-500 text-xs">
          Aucun produit disponible en boutique actuellement.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {syncedProducts.map((p) => (
            <div 
              key={p.id}
              className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 backdrop-blur-xl transition-all hover:scale-[1.02] ${
                isDarkMode ? 'bg-[#0E244E]/80 border-white/10 hover:border-[#00E5FF]' : 'bg-white border-slate-200 hover:border-[#00E5FF]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      if (p.shopId) {
                        setSelectedShopId(p.shopId);
                        setIsShopModalOpen(true);
                      } else {
                        // Ouvrir quand même avec données mockées de démo
                        setSelectedShopId('demo-shop');
                        setIsShopModalOpen(true);
                      }
                    }}
                    className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] hover:bg-[#FF7A00]/30 transition-all uppercase border border-[#FF7A00]/30 max-w-[150px] truncate cursor-pointer text-left"
                  >
                    {p.store}
                  </button>
                  <span className={`text-xs font-mono font-bold ${p.stock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    Stock : {p.stock}
                  </span>
                </div>

                {p.imageUrl && (
                  <div className="h-32 w-full rounded-2xl overflow-hidden bg-black/20 border border-white/5">
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <h4 className="text-base font-black text-white">{p.name}</h4>
                  {p.isCollector && (
                    <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30">
                      Collector
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 line-clamp-3">{p.description}</p>
                <p className="text-[10px] text-cyan-300 font-mono">⚡ {p.extraField}</p>
                {p.blockchainHash && (
                  <p className="text-[9px] text-purple-300 font-mono truncate" title={p.blockchainHash}>
                    🔗 FHT : {p.blockchainHash}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black font-mono text-[#00E5FF]">{p.price.toLocaleString()} FCFA</span>
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                    <Star size={14} className="fill-current" /> 4.9
                  </div>
                </div>

                <button
                  onClick={() => handleAddToCart(p.name, p.price)}
                  disabled={p.stock <= 0}
                  className={`w-full py-2.5 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    p.stock > 0 
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] hover:opacity-95' 
                      : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
                  }`}
                >
                  <ShoppingBag size={14} /> {p.stock > 0 ? "Ajouter au Panier" : "Rupture de stock"}
                </button>
              </div>
            </div>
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