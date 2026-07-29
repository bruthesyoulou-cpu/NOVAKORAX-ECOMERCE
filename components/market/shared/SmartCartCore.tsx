'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Trash2, Plus, Minus, CreditCard, Sparkles, Bot, ArrowRight } from 'lucide-react';
import CheckoutModal from './CheckoutModal';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  store: string;
  image: string;
};

type SmartCartCoreProps = {
  isDarkMode: boolean;
};

export default function SmartCartCore({ isDarkMode }: SmartCartCoreProps) {
  // Liste d'exemple pour le panier intelligent
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 'item-1',
      name: 'Hoodie Oversize Cyberpunk Cyan',
      price: 95000,
      quantity: 1,
      store: 'Boutique Officielle NOVAKORAX',
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'item-2',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      quantity: 2,
      store: 'Boutique NOVAKORAX PRO',
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=400&q=80',
    },
  ]);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev =>
      prev.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      })
    );
  };

  const removeItem = (id: string, name: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
    toast.error(`🗑️ "${name}" retiré du Panier IA.`);
  };

  const totalAmount = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn py-2">
      
      {/* Modale de Paiement intégrée */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        isDarkMode={isDarkMode}
        totalAmount={totalAmount}
        onSuccessfulCheckout={() => {
          setCartItems([]);
          toast.success("🎉 Votre panier a été vidé suite au paiement validé.");
        }}
      />

      {/* En-tête du Panier */}
      <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-2 shadow-xl ${
        isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30' : 'bg-white border-[#FF7A00]/30'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <ShoppingBag size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-white">Panier Intelligent Core</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF]" /> Synchronisation IA Master multi-vendeurs active
            </p>
          </div>
        </div>
      </div>

      {/* Liste des articles */}
      {cartItems.length === 0 ? (
        <div className="p-10 text-center rounded-3xl bg-black/40 border border-white/10 text-slate-400 space-y-3">
          <ShoppingBag size={36} className="mx-auto text-slate-500" />
          <p className="text-xs font-bold uppercase tracking-wider">Votre panier intelligent est vide.</p>
          <p className="text-xs text-slate-500">Explorez la boutique officielle ou les vendeurs pro pour ajouter des articles.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {cartItems.map((item) => (
              <div key={item.id} className="p-4 rounded-3xl bg-black/60 border border-white/10 hover:border-[#00E5FF]/40 transition-all flex flex-wrap items-center justify-between gap-4 shadow-xl">
                
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-2xl object-cover border border-white/10" />
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono font-bold text-[#00E5FF] uppercase">{item.store}</span>
                    <h5 className="text-xs font-bold text-white">{item.name}</h5>
                    <p className="text-xs font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {/* Contrôle quantité */}
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="p-1 rounded-lg hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-xs font-mono font-bold px-2 text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 rounded-lg hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {/* Bouton supprimer */}
                  <button
                    onClick={() => removeItem(item.id, item.name)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

              </div>
            ))}
          </div>

          {/* Résumé et Total */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-black/80 to-[#0E244E]/60 border border-white/10 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Général</span>
              <span className="text-xl font-mono font-black text-[#FF7A00]">
                {totalAmount.toLocaleString()} FCFA
              </span>
            </div>

            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-95 cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <CreditCard size={16} /> Procéder au Paiement Sécurisé <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}