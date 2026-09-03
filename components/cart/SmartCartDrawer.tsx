'use client';

import React, { useState, useEffect } from 'react';
import { X, MapPin, CreditCard, Wallet, Smartphone, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';
import OrderSuccessModal from '@/components/checkout/OrderSuccessModal';

type CartItem = {
  product_id: string;
  name: string;
  price_fcfa: number;
  quantity: number;
  image_url: string;
  shop_id: string;
};

type SmartCartDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
};

export default function SmartCartDrawer({ isOpen, onClose, isDarkMode }: SmartCartDrawerProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Checkout Form
  const [deliveryAddress, setDeliveryAddress] = useState('Dakar, Point E (Coordonnées GPS actives)');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<'Wave' | 'Orange Money' | 'Free Money' | 'Carte' | 'Espèces'>('Wave');
  
  // Success state
  const [successOrder, setSuccessOrder] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setCurrentUser(session.user);
          setFullName(session.user.user_metadata?.full_name || '');
        }
        
        // Simuler le chargement des articles locaux pour ce composant
        const localCart = localStorage.getItem('nkx_cart');
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          // Bouchon temporaire pour tester le flux
          setCartItems([{
            product_id: 'prod-001',
            name: 'Veste Bomber Novakorax',
            price_fcfa: 45000,
            quantity: 1,
            image_url: '/products/bomber.jpg',
            shop_id: 'shop-123'
          }]);
        }
      } catch (err) {}
    };
    if (isOpen) init();
  }, [isOpen]);

  const totalAmount = cartItems.reduce((acc, item) => acc + item.price_fcfa * item.quantity, 0);
  const fhtDonation = Math.floor(totalAmount * 0.02);

  const handleCheckout = async () => {
    if (!currentUser) {
      toast.error("Veuillez vous connecter pour finaliser l'achat.");
      return;
    }
    if (!phoneNumber) {
      toast.error("Veuillez renseigner votre numéro de téléphone pour le paiement.");
      return;
    }

    triggerHapticClick();
    setLoading(true);

    try {
      // Préparation du payload pour la RPC
      const payloadItems = cartItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price_unit: item.price_fcfa
      }));

      // L'appel transactionnel atomique qui gère le stock et génère la commande
      const { data, error } = await supabase.rpc('process_client_checkout_sovereign', {
        p_user_id: currentUser.id,
        p_shop_id: cartItems[0]?.shop_id || 'shop-global',
        p_items: payloadItems,
        p_total_amount_fcfa: totalAmount,
        p_payment_channel: selectedChannel,
        p_delivery_address: deliveryAddress,
        p_customer_phone: phoneNumber,
        p_customer_name: fullName
      });

      if (error) {
        toast.error(`Erreur d'initialisation : ${error.message}`);
        return;
      }

      // Vider le panier local
      localStorage.removeItem('nkx_cart');
      setCartItems([]);
      
      // Stocker les données de commande pour le succès
      const orderData = {
        order_id: data || `NKX-2026-${Math.floor(Math.random() * 10000)}`,
        amount: totalAmount,
        donation: fhtDonation,
        method: selectedChannel
      };
      
      if (selectedChannel === 'Espèces') {
        setSuccessOrder(orderData);
      } else {
        // Redirection profonde vers l'appli de Mobile Money (Simulation via Success Modal)
        toast.info("Redirection sécurisée vers l'opérateur de paiement...");
        setTimeout(() => setSuccessOrder(orderData), 1500);
      }

    } catch (err) {
      toast.error("Échec de la transaction réseau.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen && !successOrder) return null;

  if (successOrder) {
    return (
      <OrderSuccessModal 
        order={successOrder} 
        onClose={() => {
          setSuccessOrder(null);
          onClose();
        }} 
        isDarkMode={isDarkMode} 
      />
    );
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]" onClick={onClose} />
      
      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md shadow-2xl z-[101] transform transition-transform duration-300 flex flex-col ${
        isDarkMode ? 'bg-[#0A101D] border-l border-white/10 text-white' : 'bg-slate-50 border-l border-slate-200 text-slate-900'
      }`}>
        <div className="p-5 flex items-center justify-between border-b border-white/10">
          <h2 className="text-lg font-black tracking-widest uppercase">Smart Cart</h2>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Items */}
          <div className="space-y-4">
            {cartItems.map((item, idx) => (
              <div key={idx} className="flex gap-4 p-3 bg-white/5 rounded-2xl border border-white/10">
                <div className="w-16 h-16 bg-white/10 rounded-xl overflow-hidden flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{item.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">Qté: {item.quantity}</p>
                  <p className="text-[#00E5FF] font-black font-mono mt-1">{item.price_fcfa.toLocaleString()} F</p>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Info */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Nom Complet</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]" placeholder="Saisissez votre nom" />
            </div>
            
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block flex items-center gap-1"><MapPin size={12}/> Adresse de Livraison (GPS)</label>
              <input type="text" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]" />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block flex items-center gap-1"><Smartphone size={12}/> Numéro (Mobile Money)</label>
              <input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00E5FF]" placeholder="ex: 77 123 45 67" />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-1"><Wallet size={12}/> Moyen de Paiement</label>
              <div className="grid grid-cols-2 gap-2">
                {['Wave', 'Orange Money', 'Carte', 'Espèces'].map(method => (
                  <button 
                    key={method}
                    onClick={() => setSelectedChannel(method as any)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all ${selectedChannel === method ? 'bg-[#00E5FF]/20 border-[#00E5FF]/50 text-[#00E5FF]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-white/10 bg-black/40 space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-xs text-slate-400">Total à payer</p>
              <p className="text-2xl font-black font-mono text-white">{totalAmount.toLocaleString()} FCFA</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-rose-400 flex items-center justify-end gap-1"><ShieldCheck size={12}/> Don FHT Inclus</p>
              <p className="text-sm font-bold font-mono text-rose-400">{fhtDonation.toLocaleString()} FCFA</p>
            </div>
          </div>
          
          <button 
            onClick={handleCheckout}
            disabled={loading || cartItems.length === 0}
            className="w-full py-4 bg-gradient-to-r from-[#00E5FF] to-[#0091FF] hover:from-[#00E5FF]/90 hover:to-[#0091FF]/90 text-slate-950 font-black tracking-widest uppercase rounded-xl transition-all shadow-[0_0_20px_rgba(0,229,255,0.3)] flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
            {selectedChannel === 'Espèces' ? 'Confirmer la commande' : `Payer via ${selectedChannel}`}
          </button>
        </div>
      </div>
    </>
  );
}
