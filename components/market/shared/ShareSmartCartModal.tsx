'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, X, Trash2, CheckCircle2, QrCode, ShieldCheck, Truck, Bot, Sparkles, CreditCard, Share2, Eye, Zap, RefreshCw, AlertTriangle, Lock, Heart } from 'lucide-react';
import CartDonationWidget from '@/components/market/donation/CartDonationWidget';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  storeOrigin: 'Boutique Officielle NOVAKORAX' | 'Boutique NOVAKORAX PRO' | string;
  imageBg?: string;
  category?: string;
  solidaire?: boolean;
};

type OrderRecord = {
  orderId: string;
  date: string;
  totalAmount: number;
  itemsCount: number;
  status: 'Validée par IA' | 'En attente de validation' | 'En cours de livraison' | 'Livrée avec succès' | 'Paiement Différé (En attente)';
  qrCodeUrl: string;
  storeBreakdown: string;
  paymentMethod: string;
};

type ShareSmartCartModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
};

export default function ShareSmartCartModal({ isOpen, onClose, isDarkMode }: ShareSmartCartModalProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('novakorax_user_cart');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Erreur de parsing du panier initial", e);
        }
      }
    }
    return [
      {
        id: 'item-1',
        name: 'Hoodie Oversize Cyberpunk Cyan',
        price: 95000,
        quantity: 1,
        storeOrigin: 'Boutique Officielle NOVAKORAX',
        category: 'streetwear'
      },
      {
        id: 'item-2',
        name: 'Casquette Snapback Solar Pro',
        price: 18500,
        quantity: 2,
        storeOrigin: 'Boutique NOVAKORAX PRO',
        category: 'accessoires'
      }
    ];
  });

  const [ordersHistory, setOrdersHistory] = useState<OrderRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'cart' | 'history' | 'favorites'>('cart');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  
  // Paramètres de paiement et livraison avancés
  const [paymentMethod, setPaymentMethod] = useState<string>('Mobile Money (Orange/MTN)');
  const [deliveryMode, setDeliveryMode] = useState<string>('Standard (48h)');
  const [promoCode, setPromoCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  
  // Options modernes : Split Payment & Paiement différé
  const [isSplitPayment, setIsSplitPayment] = useState<boolean>(false);
  const [splitMethod2, setSplitMethod2] = useState<string>('Portefeuille Fidélité');
  const [splitAmount1, setSplitAmount1] = useState<number>(0);
  const [isDeferredPayment, setIsDeferredPayment] = useState<boolean>(false);
  
  // État du don manuel additionnel depuis le widget panier
  const [manualCartDonation, setManualCartDonation] = useState<number>(0);

  // État de l'analyse anti-fraude de l'IA
  const [isAnalyzingFraud, setIsAnalyzingFraud] = useState<boolean>(false);

  // 🌟 État des favoris synchronisés dynamiquement avec le LocalStorage et l'événement global
  const [favoritesList, setFavoritesList] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    // Charger l'historique des commandes
    const savedOrders = localStorage.getItem('novakorax_orders_history');
    if (savedOrders) {
      try {
        setOrdersHistory(JSON.parse(savedOrders));
      } catch (e) {
        console.error("Erreur de chargement des commandes", e);
      }
    }

    // 🌟 Fonction de chargement du panier depuis le stockage local
    const loadCart = () => {
      const savedCart = localStorage.getItem('novakorax_user_cart');
      if (savedCart) {
        try {
          setCartItems(JSON.parse(savedCart));
        } catch (e) {
          console.error("Erreur de chargement du panier", e);
        }
      } else {
        const defaultCart: CartItem[] = [
          {
            id: 'item-1',
            name: 'Hoodie Oversize Cyberpunk Cyan',
            price: 95000,
            quantity: 1,
            storeOrigin: 'Boutique Officielle NOVAKORAX',
            category: 'streetwear'
          },
          {
            id: 'item-2',
            name: 'Casquette Snapback Solar Pro',
            price: 18500,
            quantity: 2,
            storeOrigin: 'Boutique NOVAKORAX PRO',
            category: 'accessoires'
          }
        ];
        setCartItems(defaultCart);
        localStorage.setItem('novakorax_user_cart', JSON.stringify(defaultCart));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
      }
    };

    loadCart();

    // 🌟 Fonction de chargement des favoris depuis le stockage local
    const loadFavorites = () => {
      const savedFavs = localStorage.getItem('novakorax_user_favorites');
      if (savedFavs) {
        try {
          const parsed = JSON.parse(savedFavs);
          const formatted = parsed.map((p: any) => ({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: 1,
            storeOrigin: p.store || p.storeOrigin || 'Boutique NOVAKORAX PRO',
            solidaire: p.solidaire
          }));
          setFavoritesList(formatted);
        } catch (e) {
          console.error("Erreur de chargement des favoris", e);
          setFavoritesList([]);
        }
      } else {
        setFavoritesList([]);
      }
    };

    loadFavorites();

    const handleStorageChange = () => {
      loadCart();
      loadFavorites();
    };

    // 🌟 Écouteurs pour synchroniser en temps réel
    window.addEventListener('novakorax_favorites_updated', loadFavorites);
    window.addEventListener('novakorax_cart_updated', loadCart);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('novakorax_favorites_updated', loadFavorites);
      window.removeEventListener('novakorax_cart_updated', loadCart);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const officialItems = cartItems.filter(item => item.storeOrigin === 'Boutique Officielle NOVAKORAX');
  const proItems = cartItems.filter(item => item.storeOrigin === 'Boutique NOVAKORAX PRO');

  const subTotalOfficial = officialItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const subTotalPro = proItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const rawTotal = subTotalOfficial + subTotalPro;

  const deliveryFee = deliveryMode === 'Express (24h)' ? 5000 : deliveryMode === 'Point Relais' ? 1500 : 3000;
  const tax = Math.round(rawTotal * 0.05);

  const automaticFoundationDonation = rawTotal >= 10000 ? 100 : 0;
  const totalFoundationContributions = automaticFoundationDonation + manualCartDonation;

  const finalTotal = Math.max(0, rawTotal + deliveryFee + tax + totalFoundationContributions - discount);

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(prev => {
      const updated = prev.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      });
      localStorage.setItem('novakorax_user_cart', JSON.stringify(updated));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
      return updated;
    });
  };

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('novakorax_user_cart', JSON.stringify(updated));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
      return updated;
    });
    toast.info("Article retiré du panier.");
  };

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'NOVAKORAX2026') {
      setDiscount(5000);
      toast.success("🎁 Code promo appliqué : -5 000 FCFA !");
    } else {
      toast.error("Code promo invalide ou expiré.");
    }
  };

  // Transférer un favori vers le Panier Actif
  const handleMoveFavToCart = (item: CartItem) => {
    setCartItems(prev => {
      const updated = [...prev, item];
      localStorage.setItem('novakorax_user_cart', JSON.stringify(updated));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
      return updated;
    });
    toast.success(`🛒 "${item.name}" transféré des favoris vers le Panier Actif en 1-clic !`);
  };

  // Supprimer un favori de la liste et du localStorage
  const handleRemoveFavorite = (id: string, name: string) => {
    const updated = favoritesList.filter(fav => fav.id !== id);
    setFavoritesList(updated);
    localStorage.setItem('novakorax_user_favorites', JSON.stringify(updated));
    // Déclencher l'événement pour propager la suppression aux autres composants si nécessaire
    window.dispatchEvent(new Event('novakorax_favorites_updated'));
    toast.info(`🗑️ "${name}" retiré de vos favoris.`);
  };

  const handleShareFavoritesList = () => {
    toast.success("🔗 Lien de partage de votre liste de favoris (Synchronisée IA) copié !");
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.error("Votre panier est vide !");
      return;
    }

    setIsAnalyzingFraud(true);
    toast.info("🤖 IA Master Heaven Terrence : Analyse anti-fraude et vérification des stocks en cours...");

    setTimeout(() => {
      setIsAnalyzingFraud(false);

      if (finalTotal > 1000000) {
        toast.error("⚠️ Alerte IA Master : Transaction suspecte détectée, escalade vers l'Admin.");
        return;
      }

      const newOrderId = `NKX-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${newOrderId}`;

      const paymentDescription = isDeferredPayment 
        ? 'Paiement Différé (Rappel IA activé)' 
        : isSplitPayment 
        ? `Split (${paymentMethod} + ${splitMethod2})` 
        : paymentMethod;

      const orderStatus = isDeferredPayment ? 'Paiement Différé (En attente)' : 'Validée par IA';

      const newOrder: OrderRecord = {
        orderId: newOrderId,
        date: new Date().toLocaleString(),
        totalAmount: finalTotal,
        itemsCount: cartItems.reduce((acc, i) => acc + i.quantity, 0),
        status: orderStatus,
        qrCodeUrl: qrApiUrl,
        storeBreakdown: `${officialItems.length} Officiel(s) | ${proItems.length} Pro(s)`,
        paymentMethod: paymentDescription
      };

      const updatedHistory = [newOrder, ...ordersHistory];
      setOrdersHistory(updatedHistory);
      localStorage.setItem('novakorax_orders_history', JSON.stringify(updatedHistory));

      setSelectedOrder(newOrder);
      setCartItems([]);
      localStorage.setItem('novakorax_user_cart', JSON.stringify([]));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
      toast.success(`🎉 Commande ${newOrderId} pré-autorisée et verrouillée avec succès ! (${totalFoundationContributions} FCFA versés à la Fondation FHT)`);
    }, 1500);
  };

  const handleExpressCheckout = () => {
    if (cartItems.length === 0) {
      const expressItems = [{ id: 'exp-1', name: 'Hoodie Exclusif Express Novakorax', price: 95000, quantity: 1, storeOrigin: 'Boutique Officielle NOVAKORAX' }];
      setCartItems(expressItems);
      localStorage.setItem('novakorax_user_cart', JSON.stringify(expressItems));
      window.dispatchEvent(new Event('novakorax_cart_updated'));
    }
    setPaymentMethod('Portefeuille Fidélité (Express 1-Clic)');
    setDeliveryMode('Express (24h)');
    setTimeout(() => {
      handleProceedToCheckout();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-black/30">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider">Panier Intelligent Unifié & Tunnel de Paiement IA</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Bot size={13} className="text-[#00E5FF]" /> Supervision anti-fraude IA Master Heaven Terrence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExpressCheckout}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(255,122,0,0.4)] cursor-pointer hover:opacity-90 transition-all"
            >
              <Zap size={14} /> Express 1-Clic
            </button>
            <button 
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white cursor-pointer transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Barre de navigation interne */}
        <div className="flex p-2 bg-black/40 border-b border-white/10 gap-2 px-6">
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'cart' ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Panier Actif ({cartItems.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'favorites' ? 'bg-gradient-to-r from-rose-500 to-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Favoris ({favoritesList.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'history' ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Suivi & Historique ({ordersHistory.length})
          </button>
        </div>

        {/* Corps de la modale */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'cart' ? (
            selectedOrder ? (
              <div className="text-center space-y-6 p-6 rounded-3xl bg-black/40 border border-[#00E5FF]/40 animate-fadeIn">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#00E5FF]/20 text-[#00E5FF] flex items-center justify-center border border-[#00E5FF]/40">
                  <CheckCircle2 size={36} />
                </div>
                <div>
                  <h4 className="text-xl font-black uppercase tracking-wider">Commande Validée et Verrouillée !</h4>
                  <p className="text-xs font-mono text-cyan-400 mt-1">N° de commande : {selectedOrder.orderId}</p>
                </div>

                <div className="p-4 bg-white rounded-2xl inline-block shadow-lg">
                  <img src={selectedOrder.qrCodeUrl} alt="QR Code de Livraison" className="w-36 h-36 mx-auto" />
                  <p className="text-[10px] text-slate-900 font-bold mt-2 uppercase">QR Code de suivi et livraison</p>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p>Moyen de paiement : <span className="font-bold text-[#00E5FF]">{selectedOrder.paymentMethod}</span></p>
                  <p>Statut IA : <span className="font-bold text-emerald-400">{selectedOrder.status}</span></p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-wider cursor-pointer transition-all"
                >
                  Fermer & Continuer mes achats
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {cartItems.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 space-y-3">
                    <ShoppingBag size={48} className="mx-auto opacity-40" />
                    <p className="text-sm">Votre panier intelligent est vide.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                      {officialItems.length > 0 && (
                        <div className="space-y-3 p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                            <span className="text-xs font-black text-[#00E5FF] uppercase tracking-wider flex items-center gap-1.5">
                              <ShieldCheck size={14} /> Boutique Officielle NOVAKORAX ({officialItems.length})
                            </span>
                            <span className="text-xs font-mono font-bold text-white">
                              {subTotalOfficial.toLocaleString()} FCFA
                            </span>
                          </div>
                          {officialItems.map(item => (
                            <div key={item.id} className="flex items-center justify-between gap-4 py-2">
                              <div>
                                <h5 className="text-sm font-bold">{item.name}</h5>
                                <p className="text-xs text-slate-400">{item.price.toLocaleString()} FCFA</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-xl border border-white/10">
                                  <button onClick={() => handleUpdateQuantity(item.id, -1)} className="text-slate-400 hover:text-white cursor-pointer font-bold px-1">-</button>
                                  <span className="text-xs font-mono">{item.quantity}</span>
                                  <button onClick={() => handleUpdateQuantity(item.id, 1)} className="text-slate-400 hover:text-white cursor-pointer font-bold px-1">+</button>
                                </div>
                                <button onClick={() => handleRemoveItem(item.id)} className="text-rose-400 hover:text-rose-300 cursor-pointer p-1">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {proItems.length > 0 && (
                        <div className="space-y-3 p-4 rounded-2xl bg-orange-950/20 border border-orange-500/30">
                          <div className="flex items-center justify-between border-b border-orange-500/20 pb-2">
                            <span className="text-xs font-black text-[#FF7A00] uppercase tracking-wider flex items-center gap-1.5">
                              <Truck size={14} /> Boutique NOVAKORAX PRO ({proItems.length})
                            </span>
                            <span className="text-xs font-mono font-bold text-white">
                              {subTotalPro.toLocaleString()} FCFA
                            </span>
                          </div>
                          {proItems.map(item => (
                            <div key={item.id} className="flex items-center justify-between gap-4 py-2">
                              <div>
                                <h5 className="text-sm font-bold">{item.name}</h5>
                                <p className="text-xs text-slate-400">{item.price.toLocaleString()} FCFA</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-xl border border-white/10">
                                  <button onClick={() => handleUpdateQuantity(item.id, -1)} className="text-slate-400 hover:text-white cursor-pointer font-bold px-1">-</button>
                                  <span className="text-xs font-mono">{item.quantity}</span>
                                  <button onClick={() => handleUpdateQuantity(item.id, 1)} className="text-slate-400 hover:text-white cursor-pointer font-bold px-1">+</button>
                                </div>
                                <button onClick={() => handleRemoveItem(item.id)} className="text-rose-400 hover:text-rose-300 cursor-pointer p-1">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                        <p className="text-xs font-bold text-purple-300 uppercase flex items-center gap-1.5">
                          <Sparkles size={14} /> Recommandation IA Market : Produits complémentaires disponibles
                        </p>
                        <button
                          onClick={() => {
                            setCartItems(prev => [...prev, { id: 'sugg-1', name: 'Casquette Cyberpunk Édition Limitée', price: 18500, quantity: 1, storeOrigin: 'Boutique Officielle NOVAKORAX' }]);
                            toast.success("Article complémentaire ajouté !");
                          }}
                          className="text-xs px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-200 border border-purple-500/40 hover:bg-purple-500/30 cursor-pointer font-bold transition-all"
                        >
                          + Ajouter Casquette Assortie (18 500 FCFA)
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 border-b border-white/10 pb-2">Récapitulatif & Tunnel IA</h4>
                        
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between text-slate-300">
                            <span>Sous-total</span>
                            <span className="font-mono">{rawTotal.toLocaleString()} FCFA</span>
                          </div>
                          <div className="flex justify-between text-slate-300">
                            <span>Taxes (TVA 5%)</span>
                            <span className="font-mono">+{tax.toLocaleString()} FCFA</span>
                          </div>
                          <div className="flex justify-between text-slate-300">
                            <span>Frais de livraison</span>
                            <span className="font-mono">+{deliveryFee.toLocaleString()} FCFA</span>
                          </div>
                          {totalFoundationContributions > 0 && (
                            <div className="flex justify-between text-[#FF7A00] font-bold">
                              <span>Contributions FHT</span>
                              <span className="font-mono">+{totalFoundationContributions.toLocaleString()} FCFA</span>
                            </div>
                          )}
                          {discount > 0 && (
                            <div className="flex justify-between text-emerald-400 font-bold">
                              <span>Réduction</span>
                              <span className="font-mono">-{discount.toLocaleString()} FCFA</span>
                            </div>
                          )}
                        </div>

                        <CartDonationWidget 
                          isDarkMode={isDarkMode} 
                          cartTotal={rawTotal} 
                          onUpdateDonation={(amt) => setManualCartDonation(amt)} 
                        />

                        <div className="flex gap-2 pt-2">
                          <input
                            type="text"
                            placeholder="Code promo (ex: NOVAKORAX2026)"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none"
                          />
                          <button onClick={handleApplyPromo} className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer">OK</button>
                        </div>

                        <div className="space-y-1 pt-2">
                          <label className="text-[10px] uppercase text-slate-400 font-bold">Mode de livraison</label>
                          <select 
                            value={deliveryMode}
                            onChange={(e) => setDeliveryMode(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none"
                          >
                            <option value="Standard (48h)">Standard (48h) - 3 000 FCFA</option>
                            <option value="Express (24h)">Express (24h) - 5 000 FCFA</option>
                            <option value="Point Relais">Point Relais - 1 500 FCFA</option>
                          </select>
                        </div>

                        <div className="space-y-1 pt-1">
                          <label className="text-[10px] uppercase text-slate-400 font-bold">Moyen de paiement</label>
                          <select 
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none"
                          >
                            <option value="Mobile Money (Orange/MTN)">Mobile Money (Orange / MTN)</option>
                            <option value="Carte Bancaire">Carte Bancaire (Visa / Mastercard)</option>
                            <option value="Cryptomonnaie (USDT/BTC)">Cryptomonnaie (USDT / BTC)</option>
                            <option value="Portefeuille Fidélité">Portefeuille Fidélité Novakorax</option>
                          </select>
                        </div>

                      </div>

                      <div className="space-y-3 pt-4 border-t border-white/10">
                        <div className="flex justify-between items-center">
                          <span className="text-xs uppercase text-slate-400 font-bold">Total Final</span>
                          <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] font-mono">
                            {finalTotal.toLocaleString()} FCFA
                          </span>
                        </div>

                        <button
                          onClick={isAnalyzingFraud ? undefined : handleProceedToCheckout}
                          disabled={isAnalyzingFraud}
                          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          {isAnalyzingFraud ? (
                            <>
                              <RefreshCw size={16} className="animate-spin" />
                              <span>Analyse Anti-Fraude IA...</span>
                            </>
                          ) : (
                            <>
                              <Lock size={16} />
                              <span>{isDeferredPayment ? 'Activer le Paiement Différé' : 'Pré-autoriser & Valider'}</span>
                            </>
                          )}
                        </button>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )
          ) : activeTab === 'favorites' ? (
            /* 🌟 Module Favoris Intelligent entièrement synchronisé */
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-white">
                    <Heart size={16} className="fill-current text-rose-500" /> Favoris Sauvegardés ({favoritesList.length})
                  </h4>
                  <p className="text-[11px] text-slate-400">Synchronisation en temps réel avec tous les catalogues du Market</p>
                </div>

                <button 
                  onClick={handleShareFavoritesList}
                  className="px-3.5 py-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider hover:bg-purple-500/30 cursor-pointer flex items-center gap-1.5"
                >
                  <Share2 size={14} /> Partager ma liste
                </button>
              </div>

              <div className="space-y-3">
                {favoritesList.length === 0 ? (
                  <div className="p-12 text-center text-xs text-slate-400 space-y-2">
                    <Heart size={32} className="mx-auto text-slate-600 animate-pulse" />
                    <p>Aucun favori pour le moment.</p>
                    <p className="text-[10px]">Cliquez sur l'icône cœur <Heart size={12} className="inline text-rose-500 fill-current" /> de n'importe quel article pour l'ajouter ici instantanément !</p>
                  </div>
                ) : (
                  favoritesList.map((fav) => (
                    <div key={fav.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-4 hover:border-[#00E5FF]/40 transition-all">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono font-bold text-rose-400 uppercase tracking-widest">{fav.storeOrigin}</span>
                        <h5 className="text-sm font-black text-white">{fav.name}</h5>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-xs font-mono font-bold text-[#00E5FF]">{fav.price.toLocaleString()} FCFA</span>
                          {fav.solidaire && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                              <Heart size={10} className="fill-current text-rose-400" /> Don Solidaire FHT 🤝
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleMoveFavToCart(fav)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg hover:opacity-90 transition-all flex items-center gap-1.5"
                        >
                          <ShoppingBag size={14} /> Mettre au Panier
                        </button>
                        <button
                          onClick={() => handleRemoveFavorite(fav.id, fav.name)}
                          className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/30 cursor-pointer transition-all"
                          title="Retirer des favoris"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400 uppercase tracking-wider">Registre de vos commandes et livraisons</p>
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-[#00E5FF] text-xs font-mono font-bold border border-cyan-500/30">
                  {ordersHistory.length} Commandes
                </span>
              </div>

              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                {ordersHistory.map((order, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-4 hover:border-cyan-500/40 transition-all">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-[#00E5FF]">{order.orderId}</span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">Date : {order.date} • {order.paymentMethod}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 uppercase">Total</p>
                        <p className="text-sm font-black font-mono text-white">{order.totalAmount.toLocaleString()} FCFA</p>
                      </div>
                      <button 
                        onClick={() => { setSelectedOrder(order); setActiveTab('cart'); }}
                        className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#00E5FF] cursor-pointer transition-all"
                        title="Voir le QR Code"
                      >
                        <QrCode size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}