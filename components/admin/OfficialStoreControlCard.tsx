'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Store, Plus, Trash2, Sparkles, ShieldCheck } from 'lucide-react';

type OfficialStoreAdminManagerProps = {
  isDarkMode: boolean;
};

export default function OfficialStoreAdminManager({ isDarkMode }: OfficialStoreAdminManagerProps) {
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [catalog, setCatalog] = useState([
    { id: '1', name: 'Veste Cyberpunk Collector FHT', price: '45 000 FCFA', stock: '25', category: 'Textile' }
  ]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !productPrice) {
      toast.error("Veuillez remplir le nom et le prix du produit !");
      return;
    }
    const newProduct = {
      id: Date.now().toString(),
      name: productName,
      price: `${productPrice} FCFA`,
      stock: '15',
      category: 'Edition Limitée'
    };
    setCatalog([newProduct, ...catalog]);
    setProductName('');
    setProductPrice('');
    toast.success("🚀 Produit publié dans la boutique officielle et synchronisé avec le Market !");
  };

  const handleDelete = (id: string) => {
    setCatalog(catalog.filter(item => item.id !== id));
    toast.info("Produit retiré du catalogue officiel.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#071630]/95 border-orange-500/40 text-white' : 'bg-white border-slate-300 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/30">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">22. Gestion Boutique Officielle Admin</h3>
            <p className="text-xs text-slate-400">Publication directe des collections phares et synchronisation instantanée du Market.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30 flex items-center gap-1">
          <ShieldCheck size={14} /> Flagship Officiel
        </span>
      </div>

      <form onSubmit={handleAddProduct} className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-orange-400">Ajouter un produit au catalogue officiel</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Nom du produit..."
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-orange-500 outline-none"
          />
          <input
            type="number"
            placeholder="Prix en FCFA..."
            value={productPrice}
            onChange={(e) => setProductPrice(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-orange-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Publier dans la boutique & synchroniser le Market
        </button>
      </form>

      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Catalogue Actif ({catalog.length})</h4>
        <div className="space-y-2">
          {catalog.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-black/20 border border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 uppercase">{item.category}</span>
                  <span className="text-xs font-mono font-bold text-orange-400">{item.price}</span>
                  <span className="text-[10px] text-slate-400 font-mono">Stock : {item.stock}</span>
                </div>
                <h5 className="text-sm font-black text-white">{item.name}</h5>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all"
                title="Supprimer du catalogue"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}