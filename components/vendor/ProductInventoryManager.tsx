'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { PackagePlus, Image as ImageIcon, Box, AlertCircle, Save } from 'lucide-react';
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

  const mockLowStockItems = [
    { id: '1', name: 'Hoodie Noir Cyber', size: 'M', stock: 2 },
    { id: '2', name: 'T-Shirt Oversize FHT', size: 'L', stock: 1 }
  ];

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
      }).select('id').single();

      if (prodErr || !prodData) {
        toast.error("Erreur création produit.");
        return;
      }

      const variants = SIZES.map(s => ({ product_id: prodData.id, size: s, stock_quantity: stocks[s] })).filter(v => v.stock_quantity > 0);
      
      if (variants.length > 0) {
        await supabase.from('product_variants').insert(variants);
      }

      toast.success("Article mis en ligne ! Le Market a été mis à jour en direct.");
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
      {/* FORMULAIRE D'AJOUT RAPIDE */}
      <div className="lg:col-span-2 space-y-6 bg-black/20 border border-white/10 rounded-2xl p-6">
        <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2"><PackagePlus size={18} className="text-cyan-400"/> Ajout Rapide d'Article</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
             <label className="text-xs text-slate-400 font-bold">Nom de l'article</label>
             <input type="text" value={productName} onChange={e => setProductName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-cyan-500 text-sm" placeholder="Ex: T-Shirt Streetwear" />
          </div>
          <div className="space-y-1">
             <label className="text-xs text-slate-400 font-bold">Prix (FCFA)</label>
             <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-cyan-500 text-sm" placeholder="Ex: 15000" />
          </div>
        </div>

        {/* UPLOAD & 3D */}
        <div className="flex flex-wrap gap-4">
           <button className="flex-1 min-w-[200px] flex items-center justify-center gap-2 py-8 rounded-xl border border-dashed border-white/20 bg-white/5 hover:bg-white/10 transition text-slate-300 text-xs font-bold">
              <ImageIcon size={20} /> Upload Galerie (Bucket product-images)
           </button>
           <button onClick={() => setHas3D(!has3D)} className={`flex-1 min-w-[200px] flex items-center justify-center gap-2 py-8 rounded-xl border transition text-xs font-bold ${has3D ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}>
              <Box size={20} /> {has3D ? 'Essayage 3D/AR Activé' : 'Activer Modèle 3D/AR'}
           </button>
        </div>

        {/* SÉLECTEUR DE TAILLES & STOCKS */}
        <div className="space-y-2">
           <label className="text-xs text-slate-400 font-bold">Quantités par Taille</label>
           <div className="flex flex-wrap gap-3">
              {SIZES.map(s => (
                 <div key={s} className="flex-1 min-w-[60px] bg-white/5 border border-white/10 rounded-xl p-2 flex flex-col items-center gap-2">
                    <span className="text-xs font-black text-slate-300">{s}</span>
                    <input type="number" min="0" value={stocks[s]} onChange={e => handleUpdateStock(s, e.target.value)} className="w-full bg-black/40 border-none rounded-lg p-2 text-center text-white text-sm outline-none" />
                 </div>
              ))}
           </div>
        </div>

        <button onClick={handleAddProduct} disabled={loading} className="w-full flex items-center justify-center gap-2 py-4 bg-cyan-500 hover:bg-cyan-600 text-black font-black uppercase tracking-widest rounded-xl transition disabled:opacity-50">
           {loading ? 'Publication...' : <><Save size={18}/> Mettre en ligne en direct</>}
        </button>
      </div>

      {/* ALERTES STOCK */}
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
