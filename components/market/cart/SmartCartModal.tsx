'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { 
  X, 
  Trash2, 
  Bot, 
  QrCode, 
  ArrowRight, 
  Store, 
  ShieldCheck, 
  Truck, 
  CreditCard,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import CartIcon from '@/components/ui/icons/CartIcon';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  storeName: string;
  storeType: 'official' | 'pro';
  imagePlaceholderColor: string;
};

type SmartCartModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
};

export default function SmartCartModal({ isOpen, onClose, isDarkMode }: SmartCartModalProps) {
  // Mockup d'articles dans le panier répartis sur différentes boutiques
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: '1',
      name: 'Hoodie Novakorax Classic Cyan',
      price: 95000,
      quantity: 1,
      storeName: 'Boutique Officielle Novakorax',
      storeType: 'official',
      imagePlaceholderColor: 'from-cyan-950 to-slate-900 text-cyan-400'
    },
    {
      id: '2',
      name: 'Veste Bomber Urban Pro',
      price: 65000,
      quantity: 1,
      storeName: 'Dakar Streetwear Lab',
      storeType: 'pro',
      imagePlaceholderColor: 'from-orange-950 to-slate-900 text-orange-400'
    },
    {
      id: '3',
      name: 'Casquette Snapback Solar Pro',
      price: 35000,
      quantity: 2,
      storeName: 'Boutique Officielle Novakorax',
      storeType: 'official',
      imagePlaceholderColor: 'from-amber-950 to-slate-900 text-amber-400'
    }
  ]);

  const [deliveryMethod, setDeliveryMethod] = useState<'express' | 'standard' | 'relay'>('express');
  const [paymentMethod, setPaymentMethod] = useState<'mobile_money' | 'card' | 'crypto'>('mobile_money');
  const [orderValidated, setOrderValidated] = useState<boolean>(false);
  const [trackingCode, setTrackingCode] = useState<string>('');

  if (!isOpen) return null;

  // Suppression d'un article
  const removeItem = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id));
    toast.info("Article retiré du panier.");
  };

  // Calcul du total général
  const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  // Validation de la commande avec génération du code unique & QR code par l'IA
  const handleValidateOrder = () => {
    if (cartItems.length === 0) {
      toast.error("Votre panier est vide !");
      return;
    }
    const generatedCode = `NVX-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    setTrackingCode(generatedCode);
    setOrderValidated(true);
    toast.success("🤖 IA Master : Panier trié et commande validée avec succès !");
  };

  // Regroupement automatique par boutique (Tri IA)
  const groupedByStore = cartItems.reduce((acc, item) => {
    if (!acc[item.storeName]) {
      acc[item.storeName] = [];
    }
    acc[item.storeName].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 rounded-3xl border shadow-2xl relative space-y-6 ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
      }`}>
        
        {/* Bouton de fermeture */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* En-tête */}
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <CartIcon size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider bg-gradient-to-r from-white via-[#00E5FF] to-[#FF7A00] bg-clip-text text-transparent">
              Panier Intelligent Unique
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bot size={13} className="text-[#00E5FF] animate-spin-slow" /> Tri automatique par boutique sous gouvernance IA Master
            </p>
          </div>
        </div>

        {orderValidated ? (
          /* ÉCRAN DE SUCCÈS & QR CODE */
          <div className="text-center space-y-6 py-6 animate-fadeIn">
            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <CheckCircle2 size={40} />
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-black uppercase tracking-wider text-white">Commande Validée avec Succès !</h4>
              <p className="text-xs text-slate-300">L'IA Master a réparti votre commande auprès des boutiques d'origine.</p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 max-w-sm mx-auto space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">N° de Suivi Unique :</span>
                <span className="text-[#00E5FF] font-bold">{trackingCode}</span>
              </div>
              <div className="p-4 rounded-xl bg-white text-slate-950 flex flex-col items-center justify-center space-y-2">
                <QrCode size={120} className="text-slate-950" />
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase">Scannez pour réception sécurisée</span>
              </div>
            </div>

            <button
              onClick={() => { setOrderValidated(false); setCartItems([]); onClose(); }}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] cursor-pointer"
            >
              Terminer & Fermer
            </button>
          </div>
        ) : (
          /* CONTENU DU PANIER & TRI PAR BOUTIQUE */
          <div className="space-y-6">
            {cartItems.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <CartIcon size={48} className="mx-auto opacity-50" />
                <p className="text-sm font-bold text-slate-400">Votre panier intelligent est vide.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Affichage trié par boutique */}
                {Object.entries(groupedByStore).map(([storeName, items]) => (
                  <div key={storeName} className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-1.5">
                        <Store size={14} /> {storeName}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                        {items.length} article(s)
                      </span>
                    </div>

                    <div className="space-y-2">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.imagePlaceholderColor} flex items-center justify-center font-bold text-xs`}>
                              NVX
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-white">{item.name}</h5>
                              <p className="text-[10px] text-slate-400">{item.price.toLocaleString()} FCFA × {item.quantity}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono font-bold text-[#FF7A00]">
                              {(item.price * item.quantity).toLocaleString()} FCFA
                            </span>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/20 transition-all cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* OPTIONS DE LIVRAISON & PAIEMENT */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Truck size={14} className="text-[#00E5FF]" /> Mode de Livraison
                    </label>
                    <select
                      value={deliveryMethod}
                      onChange={(e) => setDeliveryMethod(e.target.value as any)}
                      className="w-full p-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white outline-none font-medium cursor-pointer"
                    >
                      <option value="express">Livraison Express (Sous 24h + QR Code)</option>
                      <option value="standard">Standard (2 à 4 jours)</option>
                      <option value="relay">Point Relais Partenaire</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <CreditCard size={14} className="text-[#FF7A00]" /> Moyen de Paiement
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full p-3 rounded-xl border border-white/10 bg-black/40 text-xs text-white outline-none font-medium cursor-pointer"
                    >
                      <option value="mobile_money">Mobile Money / Orange Money</option>
                      <option value="card">Carte Visa / Mastercard</option>
                      <option value="crypto">Crypto-monnaie (USDT / BTC)</option>
                    </select>
                  </div>
                </div>

                {/* TOTAL & VALIDATION */}
                <div className="border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase font-mono text-slate-400">Total Général Trié :</p>
                    <h4 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
                      {totalAmount.toLocaleString()} FCFA
                    </h4>
                  </div>

                  <button
                    onClick={handleValidateOrder}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck size={16} />
                    <span>Valider et Générer le QR Code</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}