'use client';

import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import OneClickBuyButton from './OneClickBuyButton';

type StickyBuyBoxProps = {
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    store: string;
  };
  selectedSize?: string;
  setSelectedSize: (size: string) => void;
  selectedColor?: string;
  setSelectedColor: (color: string) => void;
  sizes: string[];
  colors: string[];
  isDarkMode: boolean;
  onAddToCart: () => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
};

export default function StickyBuyBox({
  product,
  selectedSize,
  setSelectedSize,
  selectedColor,
  setSelectedColor,
  sizes,
  colors,
  isDarkMode,
  onAddToCart,
  scrollContainerRef
}: StickyBuyBoxProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const container = scrollContainerRef?.current;
    if (!container) return;

    const handleScroll = () => {
      // Affiche le bandeau dès que l'utilisateur scrolle plus bas que 250px dans la modale
      if (container.scrollTop > 250) {
        setShow(true);
      } else {
        setShow(false);
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [scrollContainerRef]);

  if (!show) return null;

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 p-4 border-t backdrop-blur-md shadow-2xl transition-all duration-300 animate-slideUp flex items-center justify-between gap-4 ${
      isDarkMode ? 'bg-[#0E244E]/95 border-white/10 text-white' : 'bg-white/95 border-slate-200 text-slate-900'
    }`}>
      <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
        {/* Infos Produit (Caché sur mobile) */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-black shrink-0">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase truncate max-w-[180px]">{product.name}</h4>
            <p className="text-xs font-mono text-[#FF7A00] font-bold">{product.price.toLocaleString()} FCFA</p>
          </div>
        </div>

        {/* Sélecteurs de variantes (Taille & Couleur) */}
        <div className="flex items-center gap-2">
          {sizes.length > 0 && (
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="text-[10px] bg-black/40 border border-white/20 rounded-xl px-2 py-1.5 focus:outline-none focus:border-[#00E5FF] font-bold text-white shrink-0 cursor-pointer"
            >
              {sizes.map((s) => (
                <option key={s} value={s} className="bg-slate-900">
                  Taille: {s}
                </option>
              ))}
            </select>
          )}

          {colors.length > 0 && (
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="text-[10px] bg-black/40 border border-white/20 rounded-xl px-2 py-1.5 focus:outline-none focus:border-[#00E5FF] font-bold text-white shrink-0 cursor-pointer"
            >
              {colors.map((c) => (
                <option key={c} value={c} className="bg-slate-900">
                  Color: {c}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Actions rapides */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onAddToCart}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-[10px] font-black uppercase tracking-wider text-white flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ShoppingBag size={12} />
            <span className="hidden xs:inline">Panier</span>
          </button>

          <div className="w-32 sm:w-40 shrink-0">
            <OneClickBuyButton
              productId={product.id}
              size={selectedSize}
              color={selectedColor}
              price={product.price}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
