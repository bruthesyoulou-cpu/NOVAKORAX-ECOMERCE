'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Plus, ShoppingBag } from 'lucide-react';
import { triggerHaptic } from '@/utils/haptic';

type FrequentlyBoughtTogetherProps = {
  currentProduct: {
    id: string;
    name: string;
    price: number;
    image: string;
    store: string;
  };
  isDarkMode: boolean;
  onAddToCartSuccess?: () => void;
};

type AccessoryItem = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export default function FrequentlyBoughtTogether({ currentProduct, isDarkMode, onAddToCartSuccess }: FrequentlyBoughtTogetherProps) {
  const accessories: AccessoryItem[] = [
    {
      id: 'acc-1',
      name: 'Casquette Snapback Novakorax X',
      price: 25000,
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 'acc-2',
      name: 'Chaussettes Dakar Tech Crew',
      price: 8500,
      image: 'https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&w=300&q=80',
    }
  ];

  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({
    main: true,
    'acc-1': true,
    'acc-2': true,
  });

  const handleCheckboxChange = (id: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  let totalPrice = 0;
  if (checkedItems.main) totalPrice += currentProduct.price;
  if (checkedItems['acc-1']) totalPrice += accessories[0].price;
  if (checkedItems['acc-2']) totalPrice += accessories[1].price;

  const fhtDonation = Math.ceil(totalPrice * 0.02);

  const handleAddBundleToCart = () => {
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let cart: any[] = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (e) {
        console.error(e);
      }
    }

    const itemsToAdd: { id: string; name: string; price: number; store: string }[] = [];
    if (checkedItems.main) {
      itemsToAdd.push({ id: currentProduct.id, name: currentProduct.name, price: currentProduct.price, store: currentProduct.store });
    }
    if (checkedItems['acc-1']) {
      itemsToAdd.push({ id: accessories[0].id, name: accessories[0].name, price: accessories[0].price, store: currentProduct.store });
    }
    if (checkedItems['acc-2']) {
      itemsToAdd.push({ id: accessories[1].id, name: accessories[1].name, price: accessories[1].price, store: currentProduct.store });
    }

    if (itemsToAdd.length === 0) {
      toast.error("Veuillez sélectionner au moins un article !");
      return;
    }

    itemsToAdd.forEach(item => {
      const existing = cart.find(cartItem => cartItem.name === item.name);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: `cart-${Date.now()}-${item.id}`,
          name: item.name,
          price: item.price,
          quantity: 1,
          storeOrigin: item.store,
          category: 'streetwear'
        });
      }
    });

    localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('novakorax_cart_updated'));
    triggerHaptic(30);

    toast.success(`✨ Lot ajouté au Panier IA ! (+${fhtDonation.toLocaleString()} FCFA pour la Fondation FHT 🤝)`);
    if (onAddToCartSuccess) {
      onAddToCartSuccess();
    }
  };

  return (
    <div className={`p-5 rounded-3xl border ${
      isDarkMode ? 'bg-black/60 border-white/10' : 'bg-slate-50 border-slate-200'
    } space-y-4`}>
      <h5 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
        ⚡ Fréquemment achetés ensemble
      </h5>

      <div className="flex flex-wrap items-center gap-4">
        {/* Produit Principal */}
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            checked={checkedItems.main} 
            onChange={() => handleCheckboxChange('main')}
            className="w-4 h-4 rounded border-gray-350 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
          />
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-black">
            <img src={currentProduct.image} alt={currentProduct.name} className="w-full h-full object-cover" />
          </div>
        </div>

        <Plus className="text-slate-500 shrink-0" size={16} />

        {/* Accessoire 1 */}
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            checked={checkedItems['acc-1']} 
            onChange={() => handleCheckboxChange('acc-1')}
            className="w-4 h-4 rounded border-gray-350 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
          />
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-black">
            <img src={accessories[0].image} alt={accessories[0].name} className="w-full h-full object-cover" />
          </div>
        </div>

        <Plus className="text-slate-500 shrink-0" size={16} />

        {/* Accessoire 2 */}
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            checked={checkedItems['acc-2']} 
            onChange={() => handleCheckboxChange('acc-2')}
            className="w-4 h-4 rounded border-gray-350 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
          />
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-black">
            <img src={accessories[1].image} alt={accessories[1].name} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* Détails du lot */}
      <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs text-slate-350">
            Prix total combiné : <strong className="text-white font-mono text-sm">{totalPrice.toLocaleString()} FCFA</strong>
          </p>
          <p className="text-[10px] text-orange-400 font-bold flex items-center gap-1">
            🤝 Don FHT total généré : +{fhtDonation.toLocaleString()} FCFA (2%)
          </p>
        </div>
        
        <button
          onClick={handleAddBundleToCart}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
        >
          <ShoppingBag size={14} /> Ajouter les 3 articles
        </button>
      </div>
    </div>
  );
}
