'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Cpu, Download, Sparkles, ShieldCheck, Zap, ShoppingCart, Bot } from 'lucide-react';

type DigitalProduct = {
  id: string;
  name: string;
  category: 'Applications' | 'Services IA' | 'Abonnements Pro';
  price: number;
  version: string;
  provider: string;
  imageBg: string;
};

type DigitalCategoriesProps = {
  isDarkMode: boolean;
};

export default function DigitalCategories({ isDarkMode }: DigitalCategoriesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const digitalProducts: DigitalProduct[] = [
    {
      id: 'd1',
      name: 'SaveMyWords (Desktop & Mobile)',
      category: 'Applications',
      price: 15000,
      version: 'v2.4.0',
      provider: 'Novakorax Software Lab',
      imageBg: 'from-cyan-950 to-slate-900 text-cyan-400'
    },
    {
      id: 'd2',
      name: 'Leen - Web Language Learning App',
      category: 'Applications',
      price: 25000,
      version: 'v1.0.2',
      provider: 'Heaven Terrence Foundation',
      imageBg: 'from-orange-950 to-slate-900 text-orange-400'
    },
    {
      id: 'd3',
      name: 'IA Master Market Supervisor',
      category: 'Services IA',
      price: 45000,
      version: 'v3.1 Pro',
      provider: 'IA Heaven Terrence',
      imageBg: 'from-purple-950 to-slate-900 text-purple-400'
    },
    {
      id: 'd4',
      name: 'Pass Pro Vendeur Illimité (1 An)',
      category: 'Abonnements Pro',
      price: 120000,
      version: 'Accès Global',
      provider: 'Novakorax Marketplace',
      imageBg: 'from-emerald-950 to-slate-900 text-emerald-400'
    }
  ];

  const filteredDigital = selectedCategory === 'Tous' 
    ? digitalProducts 
    : digitalProducts.filter(p => p.category === selectedCategory);

  return (
    <div className="space-y-6">
      
      {/* En-tête des catégories électroniques et digitales */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Cpu size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">
              Catégories Électroniques & Digitales • Apps & Services
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#FF7A00]" /> Téléchargements instantanés & licences sécurisées par IA
            </p>
          </div>
        </div>

        {/* Filtres de catégories */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/10">
          {['Tous', 'Applications', 'Services IA', 'Abonnements Pro'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 shadow-[0_0_10px_rgba(255,122,0,0.3)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des produits digitaux */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {filteredDigital.map((product) => (
          <div 
            key={product.id}
            className="p-4 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl hover:border-[#FF7A00]/50 transition-all space-y-3 flex flex-col justify-between"
          >
            <div className={`relative h-44 rounded-2xl bg-gradient-to-br ${product.imageBg} border border-white/10 flex items-center justify-center`}>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-white/10 text-white backdrop-blur-md">
                {product.price.toLocaleString()} FCFA
              </span>
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[8px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30">
                {product.version}
              </span>
              <Cpu size={40} className="opacity-80 animate-pulse" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#00E5FF] uppercase font-bold">{product.provider}</span>
              <h4 className="text-sm font-black text-white leading-snug">{product.name}</h4>
              <p className="text-[10px] text-slate-400">Catégorie : {product.category}</p>
            </div>

            <button
              onClick={() => toast.success(`Licence pour "${product.name}" ajoutée au Panier Intelligent !`)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00]/20 to-[#00E5FF]/20 border border-[#FF7A00]/40 text-[#FF7A00] text-xs font-bold uppercase tracking-wider hover:bg-[#FF7A00]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download size={14} /> Télécharger / Acheter
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}