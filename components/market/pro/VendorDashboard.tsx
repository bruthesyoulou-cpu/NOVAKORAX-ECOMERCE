'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { ShoppingBag, Heart, Eye, Sparkles, Star, ShieldCheck, RefreshCw, MessageSquare, Glasses, Check, Store, UserCheck, FileText, Bot, Upload, Camera, CreditCard, History, LifeBuoy, Activity, Smartphone, Coins, TrendingUp, Clock, Shuffle, BellRing, ArrowLeft, Bell } from 'lucide-react';
import PaymentHub from '../../profile/payment/PaymentHub';
import SocialHub from '../social/SocialHub';
import NotificationInboxCenter from '../notifications/NotificationInboxCenter';

type VendorProduct = {
  id: string;
  name: string;
  price: number;
  store: string;
  category: string;
  image: string;
  stock: number;
  description: string;
  features: string[];
  rating: number;
  reviewsCount: number;
  badge: string;
};

type VendorType = 'entreprise' | 'particulier';
type SubscriptionPlan = 'basic' | 'pro' | 'premium';
type ActivePaymentMode = 'mobile' | 'card' | 'crypto' | 'hybrid' | 'deferred';

type VendorDashboardProps = {
  isDarkMode: boolean;
  onAddToCart?: (item: { name: string; price: number; storeOrigin: string }) => void;
  onNavigateToCard?: (cardName: string) => void;
};

export default function VendorDashboard({ isDarkMode, onAddToCart, onNavigateToCard }: VendorDashboardProps) {
  const [viewMode, setViewMode] = useState<'catalog' | 'apply' | 'inbox'>('catalog');
  
  // États pour afficher le PaymentHub ou le SocialHub complet
  const [showPaymentHub, setShowPaymentHub] = useState<boolean>(false);
  const [showSocialHub, setShowSocialHub] = useState<boolean>(false);
  
  // États du Hub Vendeur & Modes de Paiement Actifs
  const [vendorType, setVendorType] = useState<VendorType>('entreprise');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('pro');
  const [activePaymentMode, setActivePaymentMode] = useState<ActivePaymentMode>('mobile');
  
  // Options spécifiques aux modes de paiement activés
  const [mobileOperator, setMobileOperator] = useState<'orange' | 'wave' | 'free'>('wave');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [hybridSplit, setHybridSplit] = useState<'50-50' | '70-30'>('50-50');
  const [deferredDays, setDeferredDays] = useState<number>(14);

  const [estimatedSales, setEstimatedSales] = useState<number>(500000);
  const [selectedProduct, setSelectedProduct] = useState<VendorProduct | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<'tous' | 'streetwear' | 'accessoires' | 'tech'>('tous');
  const [arModalOpen, setArModalOpen] = useState<boolean>(false);
  const [comparisonModal, setComparisonModal] = useState<boolean>(false);

  const [vendorForm, setVendorForm] = useState({
    fullName: '',
    storeName: '',
    email: '',
    phone: '',
    rccm: '',
    ninea: '',
    patente: '',
    idDocument: null as File | null,
    proofOfAddress: null as File | null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'idDocument' | 'proofOfAddress') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVendorForm({ ...vendorForm, [field]: file });
      toast.success(`📁 Document "${file.name}" attaché avec succès !`);
    }
  };

  // Calcul dynamique de la commission
  const getCommissionRate = () => {
    const baseRate = vendorType === 'entreprise' 
      ? (selectedPlan === 'basic' ? 10 : selectedPlan === 'pro' ? 7 : 5)
      : (selectedPlan === 'basic' ? 12 : selectedPlan === 'pro' ? 9 : 6);
    
    // Bonus fidélité IA : -1% si abonnement Pro ou Premium
    return selectedPlan !== 'basic' ? baseRate - 1 : baseRate;
  };

  const currentCommission = getCommissionRate();
  const baseSubscriptionPrice = selectedPlan === 'basic' ? 15000 : selectedPlan === 'pro' ? 35000 : 75000;
  const simulatedCommissionAmount = (estimatedSales * currentCommission) / 100;

  const proProducts: VendorProduct[] = [
    {
      id: 'pro-1',
      name: 'Veste Bomber Urban Pro...',
      price: 65000,
      store: 'DAKAR STREETWEAR LAB',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
      stock: 12,
      description: 'Veste technique certifiée par les laboratoires partenaires Pro. Confort absolu et isolation de pointe.',
      features: ['Tissu isolant haute performance', 'Poches tactiques zippées', 'Coupe ergonomique pro'],
      rating: 4.9,
      reviewsCount: 42,
      badge: 'BEST SELLER'
    },
    {
      id: 'pro-2',
      name: 'Casquette Snapback...',
      price: 18500,
      store: 'SOLARIS WEAR DAKAR',
      category: 'accessoires',
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80',
      stock: 25,
      description: 'Accessoire phare de la collection Solaris Wear Dakar, designé pour un look urbain percutant.',
      features: ['Matériau anti-transpiration', 'Visière renforcée', 'Ajustement universel'],
      rating: 4.7,
      reviewsCount: 19,
      badge: 'TENDANCE'
    },
    {
      id: 'pro-3',
      name: 'Licence App...',
      price: 15000,
      store: 'NOVAKORAX DIGITAL LABS',
      category: 'tech',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
      stock: 100,
      description: 'Clé d’activation logicielle et modules de productivité certifiés par la gouvernance IA Master.',
      features: ['Mises à jour à vie', 'Support technique prioritaire', 'Sécurité cryptée'],
      rating: 5.0,
      reviewsCount: 88,
      badge: 'EXCLUSIVITÉ PRO'
    },
    {
      id: 'pro-4',
      name: 'Hoodie Tactique...',
      price: 85000,
      store: 'DAKAR STREETWEAR LAB',
      category: 'streetwear',
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
      stock: 9,
      description: 'Hoodie lourd à capuche renforcée, idéal pour les créateurs et entrepreneurs de nuit.',
      features: ['Poche kangourou secrète', 'Coton polaire épais', 'Design cyberpunk'],
      rating: 4.8,
      reviewsCount: 31,
      badge: 'NOUVEAU DROP'
    }
  ];

  const toggleFavorite = (productId: string, productName: string) => {
    if (favorites.includes(productId)) {
      setFavorites(favorites.filter(id => id !== productId));
      toast.error(`💔 "${productName}" retiré de vos favoris.`);
    } else {
      setFavorites([...favorites, productId]);
      toast.success(`❤️ "${productName}" ajouté aux favoris Pro !`);
    }
  };

  const handleAddAction = (product: VendorProduct) => {
    if (onAddToCart) {
      onAddToCart({ name: product.name, price: product.price, storeOrigin: product.store });
    } else {
      toast.success(`✨ "${product.name}" (${product.store}) ajouté au Panier IA !`);
    }
  };

  const handleSubmitHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorForm.fullName || !vendorForm.storeName) {
      toast.error("Veuillez remplir les informations obligatoires de la boutique.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`🛡️ Dossier validé ! Mode actif : ${activePaymentMode.toUpperCase()} | Commission : ${currentCommission}% (Bonus fidélité inclus).`);
      setViewMode('catalog');
    }, 1500);
  };

  const filteredProducts = proProducts.filter(p => {
    if (activeCategory === 'tous') return true;
    return p.category === activeCategory;
  });

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      
      {/* Gestion de l'affichage dynamique des hubs (Paiement, Social ou Inbox) */}
      {showPaymentHub ? (
        <div className="space-y-4 animate-fadeIn">
          <button
            onClick={() => setShowPaymentHub(false)}
            className="text-xs px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/25 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Retour au Dashboard Pro
          </button>
          <PaymentHub isDarkMode={isDarkMode} />
        </div>
      ) : showSocialHub ? (
        <div className="space-y-4 animate-fadeIn">
          <button
            onClick={() => setShowSocialHub(false)}
            className="text-xs px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/25 cursor-pointer font-bold transition-all text-white flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Retour au Dashboard Pro
          </button>
          <SocialHub isDarkMode={isDarkMode} vendorPlan={selectedPlan} onAddToCart={onAddToCart} />
        </div>
      ) : (
        <>
          {/* En-tête Global */}
          <div className={`p-6 rounded-3xl border backdrop-blur-2xl space-y-4 shadow-xl ${
            isDarkMode ? 'bg-[#0E244E]/80 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
                  <Store size={26} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-wider text-white">
                    Boutique Partenaires & Hub Vendeur Pro
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                    <ShieldCheck size={14} className="text-[#FF7A00]" /> Certifié et vérifié par l'IA Master Novakorax & IA Market
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode('catalog')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === 'catalog' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  Catalogue Pro
                </button>
                <button
                  onClick={() => setViewMode('apply')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    viewMode === 'apply' ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30'
                  }`}
                >
                  <UserCheck size={14} /> Hub Vendeur / Paiements
                </button>
                <button
                  onClick={() => setViewMode('inbox')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    viewMode === 'inbox' ? 'bg-gradient-to-r from-purple-500 to-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/30'
                  }`}
                >
                  <Bell size={14} /> Messages & Avis Pro
                </button>
              </div>
            </div>

            {viewMode === 'catalog' && (
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10">
                {(['tous', 'streetwear', 'accessoires', 'tech'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      activeCategory === cat 
                        ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(255,122,0,0.4)]' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vue Catalogue Pro */}
          {viewMode === 'catalog' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => {
                const isFav = favorites.includes(product.id);
                return (
                  <div key={product.id} className="group p-4 rounded-3xl bg-black/60 border border-white/10 hover:border-[#FF7A00]/50 transition-all shadow-xl flex flex-col justify-between space-y-4 relative overflow-hidden">
                    
                    <div className="absolute top-6 left-6 z-10 flex items-center justify-between right-6 pointer-events-none">
                      <span className="px-2.5 py-1 rounded-full text-[9px] font-mono font-bold bg-black/80 backdrop-blur-md text-[#FF7A00] border border-white/10 uppercase pointer-events-auto">
                        {product.badge}
                      </span>
                      <button
                        onClick={() => toggleFavorite(product.id, product.name)}
                        className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer pointer-events-auto ${
                          isFav ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]' : 'bg-black/60 text-slate-300 hover:text-white border border-white/10'
                        }`}
                      >
                        <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="relative w-full h-44 rounded-2xl overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(product)}>
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                    </div>

                    <div className="space-y-1.5 cursor-pointer" onClick={() => setSelectedProduct(product)}>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="text-[#00E5FF] font-mono font-bold truncate max-w-[100px]">{product.store}</span>
                        <span className="text-amber-400 font-bold flex items-center gap-0.5"><Star size={10} fill="currentColor" /> {product.rating}</span>
                      </div>
                      <h4 className="text-xs font-black text-white hover:text-[#FF7A00] transition-colors truncate">{product.name}</h4>
                      <p className="text-sm font-mono font-black text-[#FF7A00]">{product.price.toLocaleString()} FCFA</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Eye size={12} /> Détails
                      </button>
                      <button
                        onClick={() => handleAddAction(product)}
                        className="py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1 transition-all"
                      >
                        <ShoppingBag size={12} /> Panier
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Vue Boîte de Réception Vendeur */}
          {viewMode === 'inbox' && (
            <div className="w-full max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
              <NotificationInboxCenter isDarkMode={isDarkMode} userRole="vendor" />
            </div>
          )}

          {/* Vue Hub Vendeur (Formulaire + Paiements Actifs & Simulateur) */}
          {viewMode === 'apply' && (
            <div className="w-full max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
              
              <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl flex items-center justify-between ${
                isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
                    <Store size={26} />
                  </div>
                  <div>
                    <h3 className="text-base font-black uppercase tracking-wider text-white">
                      CARD HUB VENDEUR – PAIEMENTS & ABONNEMENT
                    </h3>
                    <p className="text-xs text-slate-400">
                      Supervisé par l'IA Market & IA Master HEAVEN TERRENCE.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold">
                  <Sparkles size={14} className="text-[#00E5FF]" /> Paiements Actifs
                </div>
              </div>

              <form onSubmit={handleSubmitHub} className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 space-y-8 backdrop-blur-xl shadow-2xl text-white">
                
                {/* Choix du Type de Contrat */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase text-[#FF7A00] tracking-wider">Sélectionnez votre profil de contrat :</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setVendorType('entreprise')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                        vendorType === 'entreprise' 
                          ? 'bg-[#0E244E]/90 border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' 
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-white">Contrat Entreprise / Boutique</span>
                        <ShieldCheck size={16} className="text-[#FF7A00]" />
                      </div>
                      <p className="text-[11px] text-slate-400">RCCM, NINEA, Patente. Commissions réduites (4% à 9%).</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVendorType('particulier')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                        vendorType === 'particulier' 
                          ? 'bg-[#0E244E]/90 border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-white">Contrat Particulier</span>
                        <Bot size={16} className="text-[#00E5FF]" />
                      </div>
                      <p className="text-[11px] text-slate-400">CNI / Passeport (processus rapide). Commissions (5% à 11%).</p>
                    </button>
                  </div>
                </div>

                {/* Informations Générales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-white/10">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Nom complet du représentant</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Malonga Myguel"
                      value={vendorForm.fullName}
                      onChange={(e) => setVendorForm({...vendorForm, fullName: e.target.value})}
                      className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Nom de la Boutique / Marque</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Novakorax Store Dakar"
                      value={vendorForm.storeName}
                      onChange={(e) => setVendorForm({...vendorForm, storeName: e.target.value})}
                      className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
                    />
                  </div>
                </div>

                {/* Champs Spécifiques Entreprise */}
                {vendorType === 'entreprise' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">RCCM</label>
                      <input 
                        type="text" 
                        placeholder="Ex: SN-DKR-2026..."
                        value={vendorForm.rccm}
                        onChange={(e) => setVendorForm({...vendorForm, rccm: e.target.value})}
                        className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">NINEA</label>
                      <input 
                        type="text" 
                        placeholder="Ex: 008945621..."
                        value={vendorForm.ninea}
                        onChange={(e) => setVendorForm({...vendorForm, ninea: e.target.value})}
                        className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">Certificat / Patente</label>
                      <input 
                        type="text" 
                        placeholder="Numéro de patente"
                        value={vendorForm.patente}
                        onChange={(e) => setVendorForm({...vendorForm, patente: e.target.value})}
                        className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Téléchargement / Capture des Documents */}
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-bold uppercase text-slate-300">Pièces justificatives & Identité</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={(e) => handleFileChange(e, 'idDocument')} 
                    className="hidden" 
                    accept=".pdf,.png,.jpg,.jpeg"
                  />
                  <input 
                    type="file" 
                    ref={cameraInputRef} 
                    onChange={(e) => handleFileChange(e, 'proofOfAddress')} 
                    accept="image/*" 
                    capture="environment" 
                    className="hidden" 
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-6 border-2 border-dashed border-white/20 rounded-2xl text-center space-y-2 hover:border-[#FF7A00] transition-all cursor-pointer bg-black/40"
                    >
                      <Upload size={24} className="mx-auto text-[#FF7A00]" />
                      <p className="text-xs text-slate-200 font-bold">Télécharger une pièce d'identité (Fichiers)</p>
                      <span className="text-[10px] text-slate-500">PDF, PNG, JPG (Max 10Mo)</span>
                      {vendorForm.idDocument && <p className="text-[10px] text-emerald-400 font-bold">✓ {vendorForm.idDocument.name}</p>}
                    </div>

                    <div 
                      onClick={() => cameraInputRef.current?.click()}
                      className="p-6 border-2 border-dashed border-white/20 rounded-2xl text-center space-y-2 hover:border-[#00E5FF] transition-all cursor-pointer bg-black/40"
                    >
                      <Camera size={24} className="mx-auto text-[#00E5FF]" />
                      <p className="text-xs text-slate-200 font-bold">Prendre en photo (Mobile / Caméra)</p>
                      <span className="text-[10px] text-slate-500">Utiliser l'appareil photo instantanément</span>
                      {vendorForm.proofOfAddress && <p className="text-[10px] text-emerald-400 font-bold">✓ Photo enregistrée</p>}
                    </div>
                  </div>
                </div>

                {/* Sélection de l'Abonnement & Commission */}
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase text-[#00E5FF] tracking-wider">Abonnement & Commission sur Ventes (14j d'essai) :</label>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      Commission active (Bonus fidélité IA inclus) : <strong className="text-white">{currentCommission}%</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div 
                      onClick={() => setSelectedPlan('basic')}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                        selectedPlan === 'basic' ? 'bg-[#0E244E] border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-black text-white">Basic</h5>
                        <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">
                          {vendorType === 'entreprise' ? '10%' : '12%'} commission
                        </span>
                      </div>
                      <p className="text-base font-mono font-black text-[#00E5FF]">15 000 FCFA <span className="text-[10px]">/mo</span></p>
                      <p className="text-[10px] text-slate-400">Catalogue limité, support de base.</p>
                    </div>

                    <div 
                      onClick={() => setSelectedPlan('pro')}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all relative space-y-2 ${
                        selectedPlan === 'pro' ? 'bg-[#0E244E] border-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.3)]' : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="absolute -top-2.5 right-3 px-2 py-0.5 bg-[#FF7A00] text-slate-950 text-[8px] font-black uppercase rounded-full">Recommandé</div>
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-black text-white">Pro / Business</h5>
                        <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                          {vendorType === 'entreprise' ? '7%' : '9%'} commission
                        </span>
                      </div>
                      <p className="text-base font-mono font-black text-[#FF7A00]">35 000 FCFA <span className="text-[10px]">/mo</span></p>
                      <p className="text-[10px] text-slate-400">Catalogue illimité, fil média & IA.</p>
                    </div>

                    <div 
                      onClick={() => setSelectedPlan('premium')}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                        selectedPlan === 'premium' ? 'bg-[#0E244E] border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]' : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-black text-white">Premium</h5>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                          {vendorType === 'entreprise' ? '5%' : '6%'} commission
                        </span>
                      </div>
                      <p className="text-base font-mono font-black text-amber-400">75 000 FCFA <span className="text-[10px]">/mo</span></p>
                      <p className="text-[10px] text-slate-400">Visibilité maximale, support prioritaire 24/7.</p>
                    </div>
                  </div>
                </div>

                {/* GESTION DES MODES DE PAIEMENT ACTIFS */}
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <label className="text-xs font-bold uppercase text-slate-200 flex items-center gap-1.5">
                    <CreditCard size={16} className="text-[#00E5FF]" /> Modes de Paiement et Règlements Actifs
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePaymentMode('mobile')}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        activePaymentMode === 'mobile' ? 'bg-cyan-500/20 border-[#00E5FF] text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Smartphone size={18} className="text-[#00E5FF]" /> Mobile Money
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePaymentMode('card')}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        activePaymentMode === 'card' ? 'bg-cyan-500/20 border-[#00E5FF] text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <CreditCard size={18} className="text-[#FF7A00]" /> Carte Bancaire
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePaymentMode('crypto')}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        activePaymentMode === 'crypto' ? 'bg-cyan-500/20 border-[#00E5FF] text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Coins size={18} className="text-amber-400" /> Crypto / USDT
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePaymentMode('hybrid')}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        activePaymentMode === 'hybrid' ? 'bg-cyan-500/20 border-[#00E5FF] text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Shuffle size={18} className="text-purple-400" /> Hybride
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePaymentMode('deferred')}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        activePaymentMode === 'deferred' ? 'bg-cyan-500/20 border-[#00E5FF] text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Clock size={18} className="text-emerald-400" /> Payer plus tard
                    </button>
                  </div>

                  {/* Panneau de configuration du mode de paiement sélectionné */}
                  <div className="p-4 rounded-2xl bg-black/50 border border-white/10 space-y-3 text-xs">
                    {activePaymentMode === 'mobile' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-slate-300">
                          <span>Opérateurs pris en charge : <strong className="text-[#00E5FF]">Orange Money, Wave, Free Money</strong></span>
                          <span className="text-[10px] text-emerald-400 font-mono">SMS & IA SMS Confirm active</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {(['wave', 'orange', 'free'] as const).map((op) => (
                            <button
                              type="button"
                              key={op}
                              onClick={() => setMobileOperator(op)}
                              className={`p-2 rounded-xl border uppercase font-mono text-[10px] cursor-pointer ${
                                mobileOperator === op ? 'bg-[#FF7A00] text-slate-950 font-black' : 'bg-white/5 border-white/10 text-slate-300'
                              }`}
                            >
                              {op}
                            </button>
                          ))}
                        </div>
                        <input 
                          type="tel"
                          placeholder="Numéro de téléphone (ex: +221 77 ...)"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                        />
                      </div>
                    )}

                    {activePaymentMode === 'card' && (
                      <div className="space-y-2 text-slate-300">
                        <p className="flex items-center gap-1.5 text-emerald-400 font-bold"><ShieldCheck size={14} /> Sécurité Visa / Mastercard & Cryptage 256-bit</p>
                        <p className="text-[11px] text-slate-400">Vérification automatique par l'IA Market pour bloquer toute tentative de fraude avant l'activation.</p>
                      </div>
                    )}

                    {activePaymentMode === 'crypto' && (
                      <div className="space-y-2 text-slate-300">
                        <p className="flex items-center gap-1.5 text-amber-400 font-bold"><Coins size={14} /> Paiement en Stablecoin USDT (Réseau TRC20 / BEP20)</p>
                        <p className="text-[11px] text-slate-400">Conversion automatique en monnaie locale gérée et supervisée par la blockchain IA Market.</p>
                      </div>
                    )}

                    {activePaymentMode === 'hybrid' && (
                      <div className="space-y-2 text-slate-300">
                        <p className="font-bold text-purple-300">Combinaison de deux moyens de paiement :</p>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setHybridSplit('50-50')}
                            className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold ${hybridSplit === '50-50' ? 'bg-purple-500 text-white' : 'bg-white/5 text-slate-400'}`}
                          >
                            50% Mobile Money / 50% Crypto
                          </button>
                          <button
                            type="button"
                            onClick={() => setHybridSplit('70-30')}
                            className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold ${hybridSplit === '70-30' ? 'bg-purple-500 text-white' : 'bg-white/5 text-slate-400'}`}
                          >
                            70% Carte / 30% Mobile Money
                          </button>
                        </div>
                      </div>
                    )}

                    {activePaymentMode === 'deferred' && (
                      <div className="space-y-2 text-slate-300">
                        <p className="flex items-center gap-1.5 text-emerald-400 font-bold"><BellRing size={14} /> Option "Payer plus tard" (Rappel IA)</p>
                        <p className="text-[11px] text-slate-400">Profitez de vos 14 jours d'essai, l'IA enverra des rappels automatiques avant l'échéance de règlement.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Simulateur IA de Commission & Ventes */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-orange-500/10 border border-[#00E5FF]/30 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
                    <TrendingUp size={16} /> Simulateur IA : Abonnement ({baseSubscriptionPrice.toLocaleString()} FCFA) + Commission ({currentCommission}%)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-300">Volume de ventes mensuel estimé : <strong className="text-white">{estimatedSales.toLocaleString()} FCFA</strong></label>
                      <input 
                        type="range" 
                        min="50000" 
                        max="5000000" 
                        step="50000"
                        value={estimatedSales}
                        onChange={(e) => setEstimatedSales(Number(e.target.value))}
                        className="w-full accent-[#FF7A00] cursor-pointer"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-black/60 border border-white/10 flex flex-col justify-between text-xs space-y-1">
                      <div className="flex justify-between text-slate-300">
                        <span>Abonnement :</span>
                        <span className="font-mono text-white">{baseSubscriptionPrice.toLocaleString()} FCFA</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Commission estimée ({currentCommission}%) :</span>
                        <span className="font-mono text-[#FF7A00]">{simulatedCommissionAmount.toLocaleString()} FCFA</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bouton de Soumission Global */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-[11px] text-slate-400 italic">
                    * Supervision IA Market & IA Master Heaven Terrence (Sécurité anti-fraude active).
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? "Traitement & Validation IA..." : "Valider mon Dossier & Activer la Boutique →"}
                  </button>
                </div>

              </form>

              {/* Liens et Passerelles vers les autres Cards de l'écosystème */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4">
                <button
                  onClick={() => setShowPaymentHub(true)}
                  className="p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-[#00E5FF]/50 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <CreditCard size={18} className="text-[#00E5FF] group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">Paiement & Fidélité</h5>
                  <p className="text-[10px] text-slate-400">Gestion abonnements</p>
                </button>

                <button
                  onClick={() => setShowSocialHub(true)}
                  className="p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-[#00E5FF]/50 transition-all text-left space-y-1.5 cursor-pointer group shadow-lg"
                >
                  <Sparkles size={18} className="text-[#00E5FF] group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">Fil Social & Médias</h5>
                  <p className="text-[10px] text-slate-400">Achat direct & AR</p>
                </button>

                <button
                  onClick={() => setViewMode('inbox')}
                  className="p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-purple-400/50 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <Bell size={18} className="text-purple-400 group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">Boîte de Réception</h5>
                  <p className="text-[10px] text-slate-400">Messages & commandes</p>
                </button>

                <button
                  onClick={() => onNavigateToCard?.('support')}
                  className="p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-emerald-400/50 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <LifeBuoy size={18} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">Support</h5>
                  <p className="text-[10px] text-slate-400">Assistance documents</p>
                </button>

                <button
                  onClick={() => onNavigateToCard?.('activite')}
                  className="p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-purple-400/50 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <Activity size={18} className="text-purple-400 group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">Activité</h5>
                  <p className="text-[10px] text-slate-400">Suivi performances</p>
                </button>

                <button
                  onClick={() => onNavigateToCard?.('iakath')}
                  className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-black/50 border border-white/10 hover:border-cyan-400/50 transition-all text-left space-y-1.5 cursor-pointer group"
                >
                  <Sparkles size={18} className="text-cyan-400 group-hover:scale-110 transition-transform" />
                  <h5 className="text-xs font-bold text-white">IA Market</h5>
                  <p className="text-[10px] text-slate-400">Recommandations</p>
                </button>
              </div>

            </div>
          )}
        </>
      )}

      {/* Modale Détails Produit */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl bg-[#0E244E] border border-[#FF7A00]/40 text-white space-y-6 shadow-2xl relative">
            
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-all"
            >
              ✕
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-72 rounded-2xl object-cover border border-white/10 shadow-lg" />
                
                <button
                  onClick={() => setArModalOpen(true)}
                  className="w-full py-3 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-purple-500/30 transition-all cursor-pointer"
                >
                  <Glasses size={16} /> Essai Virtuel AR / VR Pro
                </button>
              </div>

              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold text-[#FF7A00] uppercase bg-black/40 px-3 py-1 rounded-full border border-white/10">
                    {selectedProduct.store}
                  </span>
                  <h3 className="text-xl font-black">{selectedProduct.name}</h3>
                  <p className="text-xl font-mono font-black text-[#FF7A00]">{selectedProduct.price.toLocaleString()} FCFA</p>
                  
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedProduct.description}</p>

                  <div className="space-y-1.5 pt-2">
                    <h5 className="text-xs font-bold text-slate-400 uppercase">Caractéristiques techniques :</h5>
                    <ul className="space-y-1">
                      {selectedProduct.features.map((feat, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <Check size={12} className="text-emerald-400" /> {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setComparisonModal(true)}
                      className="py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw size={14} /> Comparer IA
                    </button>
                    <button
                      onClick={() => {
                        toast.success(`🚀 Achat Express Pro validé pour "${selectedProduct.name}" !`);
                        setSelectedProduct(null);
                      }}
                      className="py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 cursor-pointer"
                    >
                      Mode Express (1-clic)
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      handleAddAction(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={16} /> Ajouter au Panier Intelligent Pro
                  </button>
                </div>

              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MessageSquare size={14} className="text-[#FF7A00]" /> Avis Vendeur Pro (Modérés par IA Master)
                </h5>
                <span className="text-[10px] text-emerald-400 font-mono">100% Certifié Partenaire</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Client Partenaire Dakar</span>
                  <span className="text-[10px] text-amber-400 font-bold">⭐⭐⭐⭐⭐</span>
                </div>
                <p className="text-xs text-slate-300">Article conforme, livraison ultra rapide et service pro irréprochable.</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Modale AR */}
      {arModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-purple-500/50 text-white space-y-4 text-center">
            <Glasses size={40} className="mx-auto text-purple-400 animate-pulse" />
            <h4 className="text-lg font-black uppercase tracking-wider">Simulation AR / VR Vendeur Pro</h4>
            <p className="text-xs text-slate-300">Chargement du modèle 3D haute définition du partenaire...</p>
            <div className="p-6 rounded-2xl bg-black/60 border border-white/10 text-xs text-purple-300 font-mono">
              [ Caméra active - Environnement Pro 3D ]
            </div>
            <button
              onClick={() => setArModalOpen(false)}
              className="px-6 py-2.5 rounded-xl bg-purple-500 text-slate-950 font-black text-xs uppercase cursor-pointer hover:opacity-90"
            >
              Fermer la simulation
            </button>
          </div>
        </div>
      )}

      {/* Modale Comparaison IA */}
      {comparisonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0E244E] border border-[#FF7A00]/50 text-white space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
                <RefreshCw size={16} className="text-[#FF7A00]" /> Comparaison Intelligente Vendeurs Pro
              </h4>
              <button onClick={() => setComparisonModal(false)} className="text-xs text-slate-400 hover:text-white">✕</button>
            </div>
            <p className="text-xs text-slate-300">L'IA Master a comparé cet article avec les offres similaires des autres partenaires :</p>
            
            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span>Indice de Fiabilité Vendeur</span>
                <span className="text-emerald-400 font-bold">99.4% Certifié</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span>Garantie Partenaire</span>
                <span className="text-[#FF7A00] font-bold">12 Mois Inclus</span>
              </div>
            </div>

            <button
              onClick={() => setComparisonModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#FF7A00] text-slate-950 font-black text-xs uppercase cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}

    </div>
  );
}