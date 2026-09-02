'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PackagePlus, Image as ImageIcon, Box, AlertCircle, Save, List } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  has_3d_ar: boolean;
}

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductInventoryManager({ shopId }: { shopId: string }) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [has3D, setHas3D] = useState(false);
  const [stocks, setStocks] = useState<Record<string, number>>({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
  const [loading, setLoading] = useState(false);
  
  // NOUVEAU : État pour afficher la liste des produits connectée à Supabase
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const mockLowStockItems = [
    { id: '1', name: 'Hoodie Noir Cyber', size: 'M', stock: 2 },
    { id: '2', name: 'T-Shirt Oversize FHT', size: 'L', stock: 1 }
  ];

  // NOUVEAU : Récupérer les produits existants depuis Supabase
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('id, name, price, has_3d_ar')
          .eq('shop_id', shopId)
          .order('created_at', { ascending: false });
          
        if (data && !error) {
          setProducts(data as ProductItem[]);
        }
      } catch (err) {
        console.warn(err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [shopId]);

  const handleUpdateStock = (size: string, val: string) => {
    const num = parseInt(val) || 0;
    setStocks(prev => ({ ...prev, [size]: num }));
  };

  const handleAddProduct = async () => {
    if (!productName || !price) {
      toast.error("Veuillez remplir le nom et le prix.");
      return;
    }
    setLoading(true);
    try {
      const { data: prodData, error: prodErr } = await supabase.from('products').insert({
        shop_id: shopId,
        name: productName,
        price: parseFloat(price),
        has_3d_ar: has3D
      }).select('id, name, price, has_3d_ar').single();

      if (prodErr || !prodData) {
        // En cas d'erreur (ex: shop_id invalide à cause de la clé étrangère)
        toast.error("Erreur de connexion ou Boutique non reconnue.");
        console.error(prodErr);
        return;
      }

      const variants = SIZES.map(s => ({ product_id: prodData.id, size: s, stock_quantity: stocks[s] })).filter(v => v.stock_quantity > 0);
      
      if (variants.length > 0) {
        await supabase.from('product_variants').insert(variants);
      }

      toast.success("Article mis en ligne !");
      
      // NOUVEAU : Mise à jour immédiate de l'interface visuelle
      setProducts(prev => [prodData as ProductItem, ...prev]);
      
      // Réinitialiser le formulaire
      setProductName(''); setPrice(''); setHas3D(false); setStocks({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
    } catch (err: unknown) {
      console.warn(err);
      toast.error("Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
      {/* COLONNE GAUCHE : FORMULAIRE ET LISTE DES PRODUITS */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* FORMULAIRE */}
        <div className="bg-black/20 border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 mb-4"><PackagePlus size={18} className="text-cyan-400"/> Ajout Rapide d'Article</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="space-y-1">
               <label className="text-xs text-slate-400 font-bold">Nom de l'article</label>
               <input type="text" value={productName} onChange={e => setProductName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-cyan-500 text-sm" placeholder="Ex: T-Shirt Streetwear" />
            </div>
            <div className="space-y-1">
               <label className="text-xs text-slate-400 font-bold">Prix (FCFA)</label>
               <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-cyan-500 text-sm" placeholder="Ex: 15000" />
            </div>
          </div>

          {/* SÉLECTEUR DE TAILLES & STOCKS */}
          <div className="space-y-2 mb-6">
             <label className="text-xs text-slate-400 font-bold">Quantités par Taille</label>
             <div className="flex flex-wrap gap-3">
                {SIZES.map(s => (
                   <div key={s} className="flex-1 min-w-[50px] bg-white/5 border border-white/10 rounded-xl p-2 flex flex-col items-center gap-2">
                      <span className="text-xs font-black text-slate-300">{s}</span>
                      <input type="number" min="0" value={stocks[s]} onChange={e => handleUpdateStock(s, e.target.value)} className="w-full bg-black/40 border-none rounded-lg p-1 text-center text-white text-sm outline-none" />
                   </div>
                ))}
             </div>
          </div>

          <button onClick={handleAddProduct} disabled={loading} className="w-full flex items-center justify-center gap-2 py-4 bg-cyan-500 hover:bg-cyan-600 text-black font-black uppercase tracking-widest rounded-xl transition disabled:opacity-50 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
             {loading ? 'Publication...' : <><Save size={18}/> Mettre en ligne en direct</>}
          </button>
        </div>

        {/* NOUVEAU : LISTE VISUELLE DES PRODUITS (Preuve de connexion) */}
        <div className="bg-black/20 border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 mb-4"><List size={18} className="text-emerald-400"/> Votre Catalogue Actuel</h3>
          
          {loadingProducts ? (
            <div className="text-center p-6 text-slate-500 text-xs font-mono animate-pulse">Chargement de votre catalogue depuis Supabase...</div>
          ) : products.length === 0 ? (
            <div className="text-center p-6 text-slate-500 text-xs border border-dashed border-white/10 rounded-xl">Aucun produit dans votre boutique. Ajoutez-en un ci-dessus !</div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {products.map(product => (
                <div key={product.id} className="bg-black/40 border border-white/5 rounded-xl p-3 flex justify-between items-center hover:border-white/20 transition">
                  <div>
                    <h4 className="text-sm font-bold text-white">{product.name}</h4>
                    <p className="text-xs text-emerald-400 font-mono mt-1">{product.price.toLocaleString('fr-FR')} FCFA</p>
                  </div>
                  {product.has_3d_ar && (
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-[10px] font-black uppercase tracking-wider rounded-lg border border-purple-500/30">
                      3D / AR
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* COLONNE DROITE : ALERTES STOCK */}
      <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 h-fit space-y-4">
         <h3 className="text-sm font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
            <AlertCircle size={18} /> Alertes Stock Faible
         </h3>
         <p className="text-xs text-slate-400">Articles nécessitant un réassort immédiat (≤ 3 unités).</p>
         <div className="space-y-3">
            {mockLowStockItems.map((item, idx) => (
               <div key={idx} className="bg-black/30 border border-red-500/20 rounded-xl p-3 flex justify-between items-center">
                  <div>
                     <p className="text-xs font-bold text-white">{item.name}</p>
                     <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-1">Taille {item.size}</p>
                  </div>
                  <span className="w-6 h-6 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                     {item.stock}
                  </span>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
