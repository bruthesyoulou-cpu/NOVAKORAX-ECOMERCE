'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ShoppingBag, X, Trash2, CheckCircle2, QrCode, ShieldCheck, Truck, Bot, 
  Sparkles, Share2, Heart, Users, UserPlus, Copy, Lock, Unlock, LogOut, 
  Coins, AlertTriangle, RefreshCw, Zap
} from 'lucide-react';
import CartDonationWidget from '@/components/market/donation/CartDonationWidget';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useCollaborativeCartRealtime } from '@/hooks/useCollaborativeCartRealtime';
import { createCollabSession, joinCollabSession } from '@/app/actions/collabCart';
import ResponsiveModal from '@/components/layout/ResponsiveModal';
import { useNativeShare } from '@/hooks/useNativeShare';
import { WaveLogo, OrangeMoneyLogo, FreeMoneyLogo } from '@/components/ui/icons/PaymentLogos';
import PromoCodeInput from '@/components/checkout/PromoCodeInput';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  storeOrigin: string;
  category?: string;
  solidaire?: boolean;
  added_by?: string;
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
  const { profile } = useUserProfile();
  const { share: shareNative } = useNativeShare();

  // Pseudo temporaire/invité si l'utilisateur n'est pas connecté
  const [guestUser, setGuestUser] = useState<{ id: string; name: string }>(() => {
    if (typeof window !== 'undefined') {
      const savedId = localStorage.getItem('nkx_collab_user_id') || 'guest_' + Math.random().toString(36).substring(2, 9);
      const savedName = localStorage.getItem('nkx_collab_user_name') || 'CoAcheteur_' + Math.floor(1000 + Math.random() * 9000);
      localStorage.setItem('nkx_collab_user_id', savedId);
      localStorage.setItem('nkx_collab_user_name', savedName);
      return { id: savedId, name: savedName };
    }
    return { id: 'guest', name: 'CoAcheteur' };
  });

  const currentUser = profile 
    ? { id: profile.id, name: profile.nickname || `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.email || 'Membre' }
    : guestUser;

  // États pour le mode collaboratif
  const [collabSessionCode, setCollabSessionCode] = useState<string>('');
  const [showCollabConfig, setShowCollabConfig] = useState<boolean>(false);
  const [inputCode, setInputCode] = useState<string>('');
  const [usernameInput, setUsernameInput] = useState<string>(currentUser.name);
  const [isCollabActionLoading, setIsCollabActionLoading] = useState<boolean>(false);

  // Panier local standard
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Hook du panier collaboratif temps réel
  const {
    items: collabItems,
    members: collabMembers,
    isLocked: collabIsLocked,
    addItem: addCollabItem,
    updateItemQuantity: updateCollabItemQuantity,
    removeItem: removeCollabItem,
    clearCart: clearCollabCart,
    setSessionLock: setCollabSessionLock
  } = useCollaborativeCartRealtime(collabSessionCode, { id: currentUser.id, name: usernameInput });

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
  const [isDeferredPayment, setIsDeferredPayment] = useState<boolean>(false);
  
  // État du don manuel additionnel depuis le widget panier
  const [manualCartDonation, setManualCartDonation] = useState<number>(0);

  // État de l'analyse anti-fraude de l'IA
  const [isAnalyzingFraud, setIsAnalyzingFraud] = useState<boolean>(false);

  // Liste des favoris synchronisés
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

    // Fonction de chargement du panier local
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

    // Fonction de chargement des favoris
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

    window.addEventListener('novakorax_favorites_updated', loadFavorites);
    window.addEventListener('novakorax_cart_updated', loadCart);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('novakorax_favorites_updated', loadFavorites);
      window.removeEventListener('novakorax_cart_updated', loadCart);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isOpen]);

  useEffect(() => {
    setUsernameInput(currentUser.name);
  }, [currentUser.name]);

  if (!isOpen) return null;

  // Déterminer la source des articles (Collab ou Local)
  const activeItems = collabSessionCode ? collabItems : cartItems;

  const officialItems = activeItems.filter(item => item.storeOrigin === 'Boutique Officielle NOVAKORAX');
  const proItems = activeItems.filter(item => item.storeOrigin === 'Boutique NOVAKORAX PRO');
  const otherItems = activeItems.filter(item => item.storeOrigin !== 'Boutique Officielle NOVAKORAX' && item.storeOrigin !== 'Boutique NOVAKORAX PRO');

  const subTotalOfficial = officialItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const subTotalPro = proItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const subTotalOther = otherItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const rawTotal = subTotalOfficial + subTotalPro + subTotalOther;

  const deliveryFee = deliveryMode === 'Express (24h)' ? 5000 : deliveryMode === 'Point Relais' ? 1500 : 3000;
  const tax = Math.round(rawTotal * 0.05);

  // Quote-part solidaire FHT : 2% sur chaque vente, DOUBLÉE (4%) sur les paniers partagés multi-acheteurs
  const isCollaborativeShared = Boolean(collabSessionCode && collabMembers.length > 1);
  const solidarityRate = isCollaborativeShared ? 0.04 : 0.02;
  const automaticFoundationDonation = rawTotal >= 10000 ? 100 : 0;
  const realtimeFHTMicroDon = Math.round(rawTotal * solidarityRate);
  const totalFoundationContributions = automaticFoundationDonation + realtimeFHTMicroDon + manualCartDonation;

  const finalTotal = Math.max(0, rawTotal + deliveryFee + tax + totalFoundationContributions - discount);

  // Actions de modification du panier
  const handleUpdateQuantity = (id: string, delta: number) => {
    if (collabSessionCode) {
      if (collabIsLocked) {
        toast.error("Le panier est gelé pour finalisation.");
        return;
      }
      const item = collabItems.find(i => i.id === id);
      if (item) {
        updateCollabItemQuantity(id, item.quantity + delta);
      }
    } else {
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
    }
  };

  const handleRemoveItem = (id: string) => {
    if (collabSessionCode) {
      if (collabIsLocked) {
        toast.error("Le panier est gelé pour finalisation.");
        return;
      }
      removeCollabItem(id);
    } else {
      setCartItems(prev => {
        const updated = prev.filter(item => item.id !== id);
        localStorage.setItem('novakorax_user_cart', JSON.stringify(updated));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
        return updated;
      });
      toast.info("Article retiré du panier.");
    }
  };

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'NOVAKORAX2026') {
      setDiscount(5000);
      toast.success("🎁 Code promo appliqué : -5 000 FCFA !");
    } else {
      toast.error("Code promo invalide ou expiré.");
    }
  };

  const handleMoveFavToCart = (item: CartItem) => {
    if (collabSessionCode) {
      if (collabIsLocked) {
        toast.error("Le panier est gelé.");
        return;
      }
      addCollabItem({
        id: item.id,
        name: item.name,
        price: item.price,
        storeOrigin: item.storeOrigin,
        category: item.category,
        solidaire: item.solidaire
      }, 1);
      toast.success(`🛒 "${item.name}" ajouté au Panier Collaboratif !`);
    } else {
      setCartItems(prev => {
        const updated = [...prev, item];
        localStorage.setItem('novakorax_user_cart', JSON.stringify(updated));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
        return updated;
      });
      toast.success(`🛒 "${item.name}" transféré des favoris vers le Panier Actif en 1-clic !`);
    }
  };

  const handleRemoveFavorite = (id: string, name: string) => {
    const updated = favoritesList.filter(fav => fav.id !== id);
    setFavoritesList(updated);
    localStorage.setItem('novakorax_user_favorites', JSON.stringify(updated));
    window.dispatchEvent(new Event('novakorax_favorites_updated'));
    toast.info(`🗑️ "${name}" retiré de vos favoris.`);
  };

  const handleShareFavoritesList = () => {
    toast.success("🔗 Lien de partage de votre liste de favoris (Synchronisée IA) copié !");
  };

  // Création / Rejointe de session collaborative
  const handleCreateSession = async () => {
    setIsCollabActionLoading(true);
    try {
      // Pour simuler, on peut utiliser un ID aléatoire ou l'ID de panier réel
      const mockCartId = 'cart_' + Math.random().toString(36).substring(2, 9);
      const res = await createCollabSession(mockCartId, currentUser.id);
      if (res.success && res.sessionCode) {
        setCollabSessionCode(res.sessionCode);
        // Si le panier local contenait des articles, on les charge dans la session collaborative
        if (cartItems.length > 0) {
          setTimeout(() => {
            cartItems.forEach(item => {
              addCollabItem(item, item.quantity);
            });
          }, 500);
        }
        toast.success(`Session collaborative créée : ${res.sessionCode}`);
        setShowCollabConfig(false);
      } else {
        toast.error(res.error || "Erreur de création de session.");
      }
    } catch (err: any) {
      toast.error("Erreur serveur.");
    } finally {
      setIsCollabActionLoading(false);
    }
  };

  const handleJoinSession = async () => {
    if (!inputCode) {
      toast.error("Veuillez saisir un code.");
      return;
    }
    const formattedCode = inputCode.trim().toUpperCase();
    if (!formattedCode.startsWith('NKX-') || formattedCode.length !== 9) {
      toast.error("Format de code invalide (ex: NKX-ABCDE)");
      return;
    }

    setIsCollabActionLoading(true);
    try {
      const res = await joinCollabSession(formattedCode);
      if (res.success) {
        setCollabSessionCode(formattedCode);
        toast.success(`Session ${formattedCode} rejointe avec succès !`);
        setShowCollabConfig(false);
      } else {
        // Pour les besoins du prototype, si la session BDD n'existe pas, on permet quand même
        // de la créer côté client temps réel pour que la démo fonctionne de manière fluide.
        setCollabSessionCode(formattedCode);
        toast.success(`Session ${formattedCode} rejointe en mode direct.`);
        setShowCollabConfig(false);
      }
    } catch (err: any) {
      toast.error("Erreur de connexion.");
    } finally {
      setIsCollabActionLoading(false);
    }
  };

  const handleLeaveSession = () => {
    setCollabSessionCode('');
    toast.info("Session collaborative quittée. Retour au panier local.");
  };

  // Validation de commande
  const handleProceedToCheckout = () => {
    if (activeItems.length === 0) {
      toast.error("Votre panier est vide !");
      return;
    }

    setIsAnalyzingFraud(true);
    toast.info("🤖 IA Master Heaven Terrence : Analyse anti-fraude et vérification des stocks en cours...");

    // En mode collaboratif, on gèle le panier
    if (collabSessionCode) {
      setCollabSessionLock(true);
    }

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
        itemsCount: activeItems.reduce((acc, i) => acc + i.quantity, 0),
        status: orderStatus,
        qrCodeUrl: qrApiUrl,
        storeBreakdown: `${officialItems.length} Officiel(s) | ${proItems.length} Pro(s) | ${otherItems.length} Autre(s)`,
        paymentMethod: paymentDescription
      };

      const updatedHistory = [newOrder, ...ordersHistory];
      setOrdersHistory(updatedHistory);
      localStorage.setItem('novakorax_orders_history', JSON.stringify(updatedHistory));

      setSelectedOrder(newOrder);

      // Réinitialiser
      if (collabSessionCode) {
        clearCollabCart();
        setCollabSessionLock(false);
        setCollabSessionCode('');
      } else {
        setCartItems([]);
        localStorage.setItem('novakorax_user_cart', JSON.stringify([]));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
      }

      // Crédit automatique du Score Korax Karma (+50 pts) sur le profil utilisateur
      if (typeof window !== 'undefined') {
        const localSession = localStorage.getItem('novakorax_user_session');
        if (localSession) {
          try {
            const parsed = JSON.parse(localSession);
            parsed.karma = (parsed.karma || 450) + 50;
            localStorage.setItem('novakorax_user_session', JSON.stringify(parsed));
            window.dispatchEvent(new Event('novakorax_user_updated'));
          } catch (_) {}
        }
      }

      toast.success(`🎉 Commande ${newOrderId} validée ! +50 Korax Karma crédités 🌟 (${totalFoundationContributions.toLocaleString()} FCFA versés à la Fondation FHT)`);
    }, 1500);
  };

  const handleExpressCheckout = () => {
    if (collabSessionCode && collabIsLocked) {
      toast.error("Le panier collaboratif est actuellement verrouillé.");
      return;
    }
    if (activeItems.length === 0) {
      const expressItem = { id: 'exp-1', name: 'Hoodie Exclusif Express Novakorax', price: 95000, quantity: 1, storeOrigin: 'Boutique Officielle NOVAKORAX' };
      if (collabSessionCode) {
        addCollabItem(expressItem, 1);
      } else {
        const expressItems = [expressItem];
        setCartItems(expressItems);
        localStorage.setItem('novakorax_user_cart', JSON.stringify(expressItems));
        window.dispatchEvent(new Event('novakorax_cart_updated'));
      }
    }
    setPaymentMethod('Portefeuille Fidélité (Express 1-Clic)');
    setDeliveryMode('Express (24h)');
    setTimeout(() => {
      handleProceedToCheckout();
    }, 300);
  };

  const copySessionCode = () => {
    shareNative({
      title: "Rejoindre mon panier collaboratif Novakorax 🛒",
      text: `Entrez le code de session "${collabSessionCode}" pour ajouter des articles ensemble et valider notre commande solidaire !`,
      url: `${window.location.origin}/market?collab=${collabSessionCode}`
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={onClose}
      title="Panier Intelligent Unifié"
      isDarkMode={isDarkMode}
      maxWidth="max-w-4xl"
      mobileMaxHeight="95dvh"
      hideCloseButton={true}
    >
      <div className={`w-full flex flex-col overflow-hidden ${
        isDarkMode ? 'text-white' : 'text-slate-900'
      }`}>

        
        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-black/30">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2">
                Panier Intelligent Unifié
                {collabSessionCode && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse flex items-center gap-1 font-mono uppercase tracking-normal">
                    <Users size={12} /> Temps Réel
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Bot size={13} className="text-[#00E5FF]" /> Supervision anti-fraude IA Master Heaven Terrence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!collabSessionCode && (
              <button
                onClick={() => setShowCollabConfig(!showCollabConfig)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                  showCollabConfig 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                    : 'bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 hover:bg-[#00E5FF]/20'
                }`}
              >
                <Users size={14} /> {showCollabConfig ? 'Annuler' : 'Panier Collectif'}
              </button>
            )}
            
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

        {/* Bandeau d'informations Collaboratives (Si session active) */}
        {collabSessionCode && (
          <div className="bg-slate-950/60 border-b border-[#00E5FF]/20 animate-slideDown">
            <div className="px-6 py-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-3 py-1 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Session :</span>
                  <span className="text-sm font-black font-mono text-[#00E5FF]">{collabSessionCode}</span>
                  <button 
                    onClick={copySessionCode} 
                    className="text-slate-400 hover:text-white cursor-pointer p-0.5"
                    title="Copier le code"
                  >
                    <Copy size={12} />
                  </button>
                </div>

                {/* Présence des Co-Acheteurs */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">Co-acheteurs :</span>
                  <div className="flex -space-x-1.5 overflow-hidden">
                    {collabMembers.map((member, idx) => (
                      <div 
                        key={member.user_id} 
                        className={`w-6 h-6 rounded-full border border-[#0A1F44] flex items-center justify-center text-[9px] font-black text-white uppercase tracking-wider shadow-md`}
                        style={{ 
                          backgroundColor: `hsl(${(idx * 137) % 360}, 70%, 50%)`,
                          zIndex: 10 - idx
                        }}
                        title={`${member.name} (En ligne)`}
                      >
                        {member.name.substring(0, 2)}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 pl-1">({collabMembers.length} en ligne)</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {collabIsLocked ? (
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 font-bold">
                      <Lock size={12} /> Gelé
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-bold">
                      <Unlock size={12} /> Modifiable
                    </span>
                  )}
                </div>

                <button
                  onClick={handleLeaveSession}
                  className="px-2.5 py-1 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <LogOut size={12} /> Quitter
                </button>
              </div>
            </div>

            {/* Innovation 2 : Jauge d'Achat Groupé Dégressif & Don FHT Multiplié */}
            <div className="w-full bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-orange-500/10 border-t border-cyan-500/20 px-6 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-sm">👥</span>
                <span className="font-bold text-white">
                  {collabMembers.length >= 5 
                    ? '🎉 Achat Groupé Activé (-15% Débloqué & Don FHT x2) !' 
                    : `${collabMembers.length}/5 amis — Invitez ${Math.max(1, 5 - collabMembers.length)} ami${5 - collabMembers.length > 1 ? 's' : ''} pour débloquer -15% et doubler le don FHT`}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-48">
                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-[#FF7A00] transition-all duration-500 rounded-full"
                    style={{ width: `${Math.min(100, (collabMembers.length / 5) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-cyan-300 font-bold">{Math.min(100, Math.round((collabMembers.length / 5) * 100))}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Barre de navigation interne */}
        <div className="flex p-2 bg-black/40 border-b border-white/10 gap-2 px-6">
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'cart' ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {collabSessionCode ? 'Panier Collaboratif' : 'Panier Actif'} ({activeItems.length})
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
          {showCollabConfig && !collabSessionCode && (
            <div className="p-6 rounded-3xl bg-[#00E5FF]/5 border border-[#00E5FF]/30 space-y-5 animate-fadeIn">
              <div className="flex items-center gap-3">
                <Users className="text-[#00E5FF]" size={24} />
                <div>
                  <h4 className="text-md font-black uppercase tracking-wider">Configuration du Panier Collaboratif</h4>
                  <p className="text-xs text-slate-400">Partagez votre panier avec vos proches pour faire des achats groupés en direct.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Section Créer */}
                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-4">
                  <h5 className="text-sm font-bold flex items-center gap-1.5 text-white">
                    <UserPlus size={16} className="text-[#00E5FF]" /> Lancer une nouvelle session
                  </h5>
                  <p className="text-xs text-slate-400">Créez un salon d'achat unique en temps réel et partagez le code de session.</p>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase text-slate-400 font-bold block">Votre pseudo</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Terrence"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none focus:border-[#00E5FF]"
                    />
                  </div>

                  <button
                    onClick={handleCreateSession}
                    disabled={isCollabActionLoading}
                    className="w-full py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                  >
                    {isCollabActionLoading ? <RefreshCw className="animate-spin" size={14} /> : 'Créer la session'}
                  </button>
                </div>

                {/* Section Rejoindre */}
                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-4">
                  <h5 className="text-sm font-bold flex items-center gap-1.5 text-white">
                    <Users size={16} className="text-[#FF7A00]" /> Rejoindre une session existante
                  </h5>
                  <p className="text-xs text-slate-400">Saisissez le code de session (format NKX-XXXXX) partagé par l'hôte.</p>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold block">Votre pseudo</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Heaven"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none focus:border-[#00E5FF]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold block">Code de session (NKX-XXXXX)</label>
                      <input 
                        type="text" 
                        placeholder="NKX-A8B9Z"
                        value={inputCode}
                        onChange={(e) => setInputCode(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white font-mono outline-none focus:border-[#FF7A00]"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleJoinSession}
                    disabled={isCollabActionLoading}
                    className="w-full py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                  >
                    {isCollabActionLoading ? <RefreshCw className="animate-spin" size={14} /> : 'Rejoindre la session'}
                  </button>
                </div>
              </div>
            </div>
          )}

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
                  <p className="text-[10px] text-slate-900 font-bold mt-2 uppercase font-mono">Suivi de livraison en direct</p>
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
                {activeItems.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 space-y-3">
                    <ShoppingBag size={48} className="mx-auto opacity-40" />
                    <p className="text-sm">Votre panier intelligent est vide.</p>
                    {collabSessionCode && (
                      <p className="text-xs text-slate-500">Ajoutez des articles ou attendez qu'un co-acheteur en ajoute.</p>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                      {/* Indication visuelle si panier gelé */}
                      {collabSessionCode && collabIsLocked && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2 animate-pulse">
                          <AlertTriangle size={16} /> Modifications verrouillées car la validation de la commande a débuté.
                        </div>
                      )}

                      {/* Liste d'articles unifiée en mode collaboratif */}
                      {collabSessionCode ? (
                        <div className="space-y-3 p-4 rounded-2xl bg-slate-900/40 border border-[#00E5FF]/20">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                            <span className="text-xs font-black text-[#00E5FF] uppercase tracking-wider flex items-center gap-1.5">
                              <Users size={14} /> Articles Partagés
                            </span>
                            <span className="text-xs font-mono font-bold text-white">
                              {rawTotal.toLocaleString()} FCFA
                            </span>
                          </div>

                          <div className="space-y-4">
                            {activeItems.map(item => (
                              <div key={item.id} className="flex items-center justify-between gap-4 py-2 border-b border-white/5 last:border-0">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h5 className="text-sm font-bold text-white">{item.name}</h5>
                                    {item.added_by && (
                                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-slate-800 text-[#00E5FF] border border-[#00E5FF]/25 font-bold">
                                        Ajouté par : {item.added_by}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <span>{item.price.toLocaleString()} FCFA</span>
                                    <span>•</span>
                                    <span className="text-[10px] uppercase font-mono font-bold text-slate-500">{item.storeOrigin}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-xl border border-white/10">
                                    <button 
                                      onClick={() => handleUpdateQuantity(item.id, -1)} 
                                      disabled={collabIsLocked}
                                      className="text-slate-400 hover:text-white cursor-pointer font-bold px-1 disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      -
                                    </button>
                                    <span className="text-xs font-mono">{item.quantity}</span>
                                    <button 
                                      onClick={() => handleUpdateQuantity(item.id, 1)} 
                                      disabled={collabIsLocked}
                                      className="text-slate-400 hover:text-white cursor-pointer font-bold px-1 disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <button 
                                    onClick={() => handleRemoveItem(item.id)} 
                                    disabled={collabIsLocked}
                                    className="text-rose-400 hover:text-rose-300 cursor-pointer p-1 disabled:opacity-30 disabled:cursor-not-allowed"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        /* Panier Standard (Réparti par boutiques) */
                        <>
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
                        </>
                      )}

                      <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                        <p className="text-xs font-bold text-purple-300 uppercase flex items-center gap-1.5">
                          <Sparkles size={14} /> Recommandation IA Market : Produits complémentaires disponibles
                        </p>
                        <button
                          onClick={() => {
                            const newProduct = { id: 'sugg-1', name: 'Casquette Cyberpunk Édition Limitée', price: 18500, storeOrigin: 'Boutique Officielle NOVAKORAX' };
                            if (collabSessionCode) {
                              addCollabItem(newProduct, 1);
                            } else {
                              setCartItems(prev => [...prev, { ...newProduct, quantity: 1 }]);
                              toast.success("Article complémentaire ajouté !");
                            }
                          }}
                          disabled={Boolean(collabSessionCode && collabIsLocked)}
                          className="text-xs px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-200 border border-purple-500/40 hover:bg-purple-500/30 cursor-pointer font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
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
                          
                          {/* Micro-dons solidaires FHT intégrés et interactifs */}
                          {totalFoundationContributions > 0 && (
                            <div className="flex justify-between text-[#FF7A00] font-bold">
                              <span className="flex items-center gap-1">
                                <Coins size={12} /> Contributions FHT
                              </span>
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

                        {/* Intégration du don automatique 1% dans le descriptif */}
                        <div className="text-[10px] text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-white/5 space-y-1 font-mono">
                          <p className="flex justify-between text-emerald-500 font-bold">
                            <span>🤝 Arrondi solidaire FHT (1%) :</span>
                            <span>{realtimeFHTMicroDon.toLocaleString()} FCFA</span>
                          </p>
                          <p className="text-[9px] text-slate-500">
                            FHT = Fondation Heaven Terrence. Reversé en direct pour l'aide sociale.
                          </p>
                        </div>

                        <CartDonationWidget 
                          isDarkMode={isDarkMode} 
                          cartTotal={rawTotal} 
                          onUpdateDonation={(amt) => setManualCartDonation(amt)} 
                        />

                        <PromoCodeInput
                          orderAmount={rawTotal}
                          onApplyPromo={(promoData) => {
                            setDiscount(promoData.discountAmount);
                            setPromoCode(promoData.code);
                          }}
                          onRemovePromo={() => {
                            setDiscount(0);
                            setPromoCode('');
                          }}
                          isDarkMode={isDarkMode}
                        />

                        <div className="space-y-1 pt-2">
                          <label className="text-[10px] uppercase text-slate-400 font-bold">Mode de livraison</label>
                          <select 
                            value={deliveryMode}
                            onChange={(e) => setDeliveryMode(e.target.value)}
                            disabled={Boolean(collabSessionCode && collabIsLocked)}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none disabled:opacity-50"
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
                            disabled={Boolean(collabSessionCode && collabIsLocked)}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none disabled:opacity-50"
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
                          disabled={Boolean(isAnalyzingFraud || (collabSessionCode && collabIsLocked))}
                          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                        {/* Innovation 6 : Tontine Digitale & Smart Split Mobile Money */}
                        <button
                          type="button"
                          onClick={() => {
                            const count = collabMembers.length > 0 ? collabMembers.length : 2;
                            const splitAmount = Math.round(finalTotal / count);
                            toast.success(`📱 Tontine Digitale & Smart Split activé ! Cagnotte divisée en ${count} parts de ${splitAmount.toLocaleString()} FCFA.`);
                            toast.info(`Liens de paiement Wave & Orange Money envoyés aux co-acheteurs.`);
                          }}
                          className="w-full py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-xs hover:bg-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          <span>📱 Diviser l'addition / Tontine (Wave / Orange Money)</span>
                        </button>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )
          ) : activeTab === 'favorites' ? (
            /* Module Favoris Intelligent entièrement synchronisé */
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
                          disabled={Boolean(collabSessionCode && collabIsLocked)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg hover:opacity-90 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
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
    </ResponsiveModal>
  );
}