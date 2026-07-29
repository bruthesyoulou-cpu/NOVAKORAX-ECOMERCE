'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingCart, Users, Plus, Trash2, ShieldCheck, Sparkles, CreditCard, Lock, Check } from 'lucide-react';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  store: string;
  image: string;
  addedBy: string;
};

type CollaborativeCartProps = {
  isDarkMode: boolean;
};

export default function CollaborativeCart({ isDarkMode }: CollaborativeCartProps) {
  const [sessionCode, setSessionCode] = useState("NOVAKORAX-CART-92");
  const [participants, setParticipants] = useState<string[]>(['Malonga (Moi)', 'Dominique Kathleen']);
  
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 'c-1',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      quantity: 1,
      store: 'DAKAR STREETWEAR LAB',
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
      addedBy: 'Malonga (Moi)'
    },
    {
      id: 'c-2',
      name: 'Casquette Snapback Solaris',
      price: 18500,
      quantity: 2,
      store: 'SOLARIS WEAR DAKAR',
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
      addedBy: 'Dominique Kathleen'
    }
  ]);

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(cartItems.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: string, name: string) => {
    setCartItems(cartItems.filter(item => item.id !== id));
    toast.error(`🗑️ "${name}" retiré du panier collaboratif.`);
  };

  const handleCheckout = () => {
    toast.success("🚀 Paiement groupé initié avec succès ! Redirection vers les modes sécurisés...");
  };

  const totalAmount = cartItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête du Panier Collaboratif */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <ShoppingCart size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black uppercase tracking-wider">Panier Multi-Utilisateur (Collaboratif)</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-400 uppercase">
                Actif en direct
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Remplissez vos achats à plusieurs en temps réel pour vos projets ou votre foyer.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/60 px-4 py-2.5 rounded-2xl border border-white/10 text-xs font-mono text-[#00E5FF]">
          <Users size={16} /> Session : {sessionCode}
        </div>
      </div>

      {/* Liste des participants connectés */}
      <div className="p-4 rounded-2xl bg-black/80 border border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-400 uppercase">Membres actifs dans le panier :</span>
          {participants.map((p, idx) => (
            <span key={idx} className="px-3 py-1 rounded-full bg-white/10 font-bold text-white border border-white/10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> {p}
            </span>
          ))}
        </div>
        <button 
          onClick={() => toast.success("🔗 Lien d'invitation au panier collaboratif copié !")}
          className="text-xs font-bold text-[#FF7A00] hover:underline cursor-pointer"
        >
          + Inviter un co-acheteur
        </button>
      </div>

      {/* Liste des articles du panier */}
      <div className="space-y-4">
        {cartItems.map((item) => (
          <div key={item.id} className="p-4 md:p-6 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 group">
            
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <img src={item.image} alt={item.name} className="w-20 h-20 rounded-2xl object-cover border border-white/10 shrink-0" />
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#00E5FF]">{item.store}</span>
                <h4 className="text-sm font-black text-white">{item.name}</h4>
                <p className="text-xs font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
                <span className="inline-block px-2 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">
                  Ajouté par : <strong>{item.addedBy}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between w-full sm:w-auto gap-6">
              <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-xl border border-white/10">
                <button 
                  onClick={() => handleUpdateQuantity(item.id, -1)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center cursor-pointer"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-mono font-bold">{item.quantity}</span>
                <button 
                  onClick={() => handleUpdateQuantity(item.id, 1)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center cursor-pointer"
                >
                  +
                </button>
              </div>

              <div className="text-right">
                <p className="text-sm font-mono font-black text-white">{(item.price * item.quantity).toLocaleString()} FCFA</p>
                <button 
                  onClick={() => handleRemoveItem(item.id, item.name)}
                  className="text-[10px] text-rose-400 hover:underline pt-1 cursor-pointer flex items-center gap-1 ml-auto"
                >
                  <Trash2 size={12} /> Supprimer
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Résumé et Validation du Panier Partagé */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-sm font-bold text-slate-400 uppercase">Total Partagé</span>
          <span className="text-2xl font-mono font-black text-[#FF7A00]">{totalAmount.toLocaleString()} FCFA</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>Chaque participant peut régler sa part ou valider la commande globale en un clic.</span>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <CreditCard size={16} /> Procéder au Paiement Groupé →
          </button>
        </div>
      </div>

    </div>
  );
}