'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Shirt, ShoppingCart, Sparkles, Filter, Tag, Check, Eye } from 'lucide-react';

type PhysicalProduct = {
  id: string;
  name: string;
  category: 'Streetwear' | 'Accessoires' | 'Édition Limitée';
  price: number;
  stock: number;
  storeName: string;
  imageBg: string;
};

type PhysicalCategoriesProps = {
  isDarkMode: boolean;
};

export default function PhysicalCategories({ isDarkMode }: PhysicalCategoriesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const products: PhysicalProduct[] = [
    {
      id: 'p1',
      name: 'Hoodie Oversize Cyberpunk Cyan',
      category: 'Streetwear',
      price: 95000,
      stock: 14,
      storeName: 'Boutique Officielle Novakorax',
      imageBg: 'from-cyan-950 to-slate-900 text-cyan-400'
    },
    {
      id: 'p2',
      name: 'Casquette Snapback Solar Pro',
      category: 'Accessoires',
      price: 35000,
      stock: 28,
      storeName: 'Boutique Officielle Novakorax',
      imageBg: 'from-orange-950 to-slate-900 text-orange-400'
    },
    {
      id: 'p3',
      name: 'Veste Bomber Urban Pro',
      category: 'Streetwear',
      price: 65000,
      stock: 8,
      storeName: 'Dakar Streetwear Lab',
      imageBg: 'from-amber-950 to-slate-900 text-amber-400'
    },
    {
      id: 'p4',
      name: 'Sacoche Tactique Ripstop',
      category: 'Accessoires',
      price: 40000,
      stock: 19,
      storeName: 'Apex Gear Official',
      imageBg: 'from-purple-950 to-slate-900 text-purple-400'
    }
  ];

  const filteredProducts = selectedCategory === 'Tous' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  return (
    <div className="space-y-6">
      
      {/* En-tête des catégories physiques */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Shirt size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">
              Catégories Physiques • Streetwear & Accessoires
            </h3>
            <p className="text-xs text-slate-400">Cotons lourds, sérigraphie 3D et pièces certifiées</p>
          </div>
        </div>

        {/* Filtres de catégories */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/10">
          {['Tous', 'Streetwear', 'Accessoires', 'Édition Limitée'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-[0_0_10px_rgba(0,229,255,0.3)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des produits physiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {filteredProducts.map((product) => (
          <div 
            key={product.id}
            className="p-4 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl hover:border-[#00E5FF]/50 transition-all space-y-3 flex flex-col justify-between"
          >
            <div className={`relative h-44 rounded-2xl bg-gradient-to-br ${product.imageBg} border border-white/10 flex items-center justify-center`}>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-white/10 text-white backdrop-blur-md">
                {product.price.toLocaleString()} FCFA
              </span>
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[8px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                {product.category}
              </span>
              <Shirt size={40} className="opacity-80 animate-pulse" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#FF7A00] uppercase font-bold">{product.storeName}</span>
              <h4 className="text-sm font-black text-white leading-snug">{product.name}</h4>
              <p className="text-[10px] text-slate-400">Stock disponible : {product.stock} unités</p>
            </div>

            <button
              onClick={() => toast.success(`"${product.name}" ajouté au Panier Intelligent !`)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-bold uppercase tracking-wider hover:bg-[#00E5FF]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart size={14} /> Ajouter au Panier
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}