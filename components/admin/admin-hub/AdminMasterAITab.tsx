'use client';

import { useState } from 'react';
import { Store, ShieldCheck, Plus, Trash2, Package } from 'lucide-react';
import { toast } from 'sonner';

type AdminMasterAITabProps = {
  isDarkMode: boolean;
  onBack?: () => void;
  onOpenPortal?: () => void;
};

type OfficialProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
};

export default function AdminMasterAITab({ isDarkMode, onBack, onOpenPortal }: AdminMasterAITabProps) {
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productCategory, setProductCategory] = useState('Textile');
  const [productStock, setProductStock] = useState('25');
  const [productDescription, setProductDescription] = useState('');

  // Catalogue géré exclusivement depuis l'admin
  const [catalog, setCatalog] = useState<OfficialProduct[]>([
    { id: 'off-1', name: 'Veste Cyberpunk Collector FHT', category: 'Textile', price: 45000, stock: 25, description: 'Édition limitée officielle de la marque.' }
  ]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !productPrice) {
      toast.error("Veuillez remplir le nom et le prix du produit !");
      return;
    }

    const newProduct: OfficialProduct = {
      id: Date.now().toString(),
      name: productName,
      category: productCategory,
      price: Number(productPrice),
      stock: Number(productStock) || 10,
      description: productDescription || 'Nouveau produit officiel Novakorax.'
    };

    setCatalog([newProduct, ...catalog]);
    setProductName('');
    setProductPrice('');
    setProductDescription('');
    toast.success("🚀 Produit publié et synchronisé instantanément avec le Market public !");
  };

  const handleDelete = (id: string) => {
    setCatalog(catalog.filter(item => item.id !== id));
    toast.info("Produit retiré du catalogue officiel.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630]/95 border-orange-500/40 text-white' : 'bg-white border-slate-300 text-slate-900'
    }`}>
      
      {/* En-tête exclusif Admin */}
      <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
              <Store size={28} />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black uppercase tracking-wider">
                NOVAKORAX OFFICIAL FLAGSHIP – PANEL OFFICIEL ADMIN
              </h3>
              <p className="text-xs text-slate-400">
                Gestion exclusive de la boutique officielle et synchronisation instantanée Market.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 border border-[#00E5FF]/30 flex items-center gap-1.5">
            <ShieldCheck size={14} /> SUPERVISION SUPRÊME 👑
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 inline-block">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#FF7A00] uppercase">Événement</span>
            <span className="text-xs font-bold text-white px-3 py-0.5 rounded-md bg-white/10">: STANDARD 2026</span>
          </div>
        </div>
      </div>

      {/* Formulaire d'ajout (Réservé aux Admins) */}
      <form onSubmit={handleAddProduct} className="p-5 sm:p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
          <Package size={16} /> Ajouter un produit au catalogue officiel (Admin Only)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <input
            type="text"
            placeholder="Catégorie (ex: Textile, Accessoire)..."
            value={productCategory}
            onChange={(e) => setProductCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-orange-500 outline-none"
          />
          <input
            type="number"
            placeholder="Stock initial..."
            value={productStock}
            onChange={(e) => setProductStock(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-orange-500 outline-none"
          />
        </div>
        <textarea
          placeholder="Description du produit..."
          value={productDescription}
          onChange={(e) => setProductDescription(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-orange-500 outline-none resize-none h-20"
        />
        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Publier dans la boutique & synchroniser le Market
        </button>
      </form>

      {/* Liste des produits actifs gérés dans l'admin */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
          Catalogue Actif sous Supervision Admin ({catalog.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {catalog.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 uppercase">{item.category}</span>
                  <span className="text-xs font-mono font-bold text-[#00E5FF]">{item.price.toLocaleString()} FCFA</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Stock : {item.stock}</span>
                </div>
                <h5 className="text-sm font-black text-white">{item.name}</h5>
                <p className="text-[11px] text-slate-300">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all shrink-0"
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