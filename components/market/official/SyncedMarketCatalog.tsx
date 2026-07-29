'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Store, Star, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';

type SyncedMarketCatalogProps = {
  isDarkMode: boolean;
};

export default function SyncedMarketCatalog({ isDarkMode }: SyncedMarketCatalogProps) {
  const [syncedProducts, setSyncedProducts] = useState<any[]>([
    { id: '1', name: 'T-shirt Cyberpunk 2026', category: 'tshirt', price: 25000, stock: 12, description: '100% Coton bio, design futuriste exclusif.', extraField: 'Tailles : S, M, L, XL | Couleur : Noir Mat', store: 'Novakorax Official Store' },
    { id: '2', name: 'Sneakers Korax Runner', category: 'shoes', price: 65000, stock: 5, description: 'Chaussures légères avec amorti intelligent.', extraField: 'Pointures : 40, 41, 42, 43 | Couleur : Blanc / Cyan', store: 'Novakorax Official Store' }
  ]);

  const handleAddToCart = (productName: string, price: number) => {
    toast.success(`🛍️ "${productName}" (${price.toLocaleString()} FCFA) ajouté au Panier Intelligent !`);
    // Déclencheur de l'événement de mise à jour du panier
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wider text-white">Catalogue Synchronisé en Direct</h3>
          <p className="text-xs text-slate-400">Articles publiés et mis à jour par les marchands certifiés.</p>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-cyan-300 border border-[#00E5FF]/30 uppercase flex items-center gap-1.5">
          <ShieldCheck size={14} /> IA Market Synchro 🤖
        </span>
      </div>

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
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FF7A00]/20 text-[#FF7A00] uppercase border border-[#FF7A00]/30">
                  {p.store}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">Stock : {p.stock}</span>
              </div>
              <h4 className="text-base font-black text-white">{p.name}</h4>
              <p className="text-xs text-slate-300">{p.description}</p>
              <p className="text-[10px] text-cyan-300 font-mono">⚡ {p.extraField}</p>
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
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShoppingBag size={14} /> Ajouter au Panier
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}