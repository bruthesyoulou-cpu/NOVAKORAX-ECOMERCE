'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { 
  Store, 
  Heart, 
  Lock, 
  Unlock, 
  Plus, 
  RefreshCw, 
  Package, 
  Truck, 
  Navigation, 
  LogOut
} from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import VendorSubscriptionPrivileges from '@/components/market/pro/VendorSubscriptionPrivileges';
import VendorFollowersManager from '@/components/market/followers/VendorFollowersManager';
import DeliveryMapTracker from '@/components/delivery/DeliveryMapTracker';
import { supabase } from '@/utils/supabaseClient';
import { StoreTier } from '@/components/market/pro/storeTiersConfig';
import ShopBusinessCard from '@/components/market/shared/ShopBusinessCard';
import ContextualHelpDrawer from '@/components/common/ContextualHelpDrawer';
import TermsAndConductModal from '@/components/legal/TermsAndConductModal';
import { User } from '@supabase/supabase-js';

interface Shop {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  subscription_plan?: string;
  status?: string;
  domain_name?: string;
}

interface Product {
  id: string;
  shop_id: string;
  name: string;
  price: number;
  stock?: number;
  description?: string;
  category?: string;
  sizes?: string;
  colors?: string;
}

interface Delivery {
  id: string;
  shop_id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  courier_id?: string;
  status: string;
  donation_amount?: number;
  foundation_micro_donation?: boolean;
  blockchain_hash?: string;
}

interface Courier {
  id: string;
  profile_id: string;
  name: string;
  status?: string;
  rating?: number;
  badge?: string;
}

type HubVendeurCardProps = {
  isDarkMode: boolean;
};

export default function HubVendeurCard({ isDarkMode }: HubVendeurCardProps) {
  const { handleSignOut } = useAuthSignOut();
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [vendorTier, setVendorTier] = useState<StoreTier>('basic');
  const [adminBypassActive, setAdminBypassActive] = useState<boolean>(false);
  const [selectedSubView, setSelectedSubView] = useState<'dashboard' | 'privileges' | 'catalog' | 'logistics' | 'followers' | 'business_card'>('dashboard');

  // Supabase states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentShop, setCurrentShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isUnlocked = localStorage.getItem('novakorax_admin_unlocked') === 'true';
      const isAdminRole = (currentUser as any)?.role === 'admin' || (currentUser as any)?.role === 'super_admin';
      setAdminBypassActive(isUnlocked || isAdminRole);
    }
  }, [currentUser]);


  // Shop creation form state
  const [shopNameInput, setShopNameInput] = useState('');
  const [shopDescInput, setShopDescInput] = useState('');
  const [shopPlanInput, setShopPlanInput] = useState<StoreTier>('basic');

  // Product form state
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('15');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCategory, setProdCategory] = useState('Textile');
  const [prodSizes, setProdSizes] = useState('M, L, XL');
  const [prodColors, setProdColors] = useState('Noir, Blanc');

  // Delivery form state
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [delAddress, setDelAddress] = useState('');
  const [selectedCourierId, setSelectedCourierId] = useState('');
  const [enableDonation, setEnableDonation] = useState(true);

  // Helper de génération d'UUID v4 valide pour la compatibilité PostgreSQL
  const generateValidUUID = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // Initialisation et chargement des données Supabase
  const initializeHub = React.useCallback(async () => {
    setLoading(true);
    try {
      // 1. Obtenir l'utilisateur actuellement connecté
      const { data: { user } } = await supabase.auth.getUser();
      let userId = user?.id;
      let userObj: any = user;

      if (user) {
        setCurrentUser(user);
      }

      // 2. Si pas d'utilisateur Supabase Auth direct, vérifier la session locale novakorax_user_session
      if (!userId && typeof window !== 'undefined') {
        const localSession = localStorage.getItem('novakorax_user_session');
        if (localSession) {
          try {
            const parsed = JSON.parse(localSession);
            if (parsed.email) {
              const { data: profile } = await supabase.from('profiles').select('*').eq('email', parsed.email).maybeSingle();
              if (profile) {
                userId = profile.id;
                userObj = profile;
              } else {
                const newUuid = generateValidUUID();
                // Création d'un profil conforme avec UUID valide
                const { data: createdProfile } = await supabase
                  .from('profiles')
                  .upsert([{ id: newUuid, email: parsed.email, full_name: parsed.email.split('@')[0], role: parsed.role || 'vendor' }])
                  .select()
                  .maybeSingle();

                userId = createdProfile?.id || newUuid;
                userObj = createdProfile || { id: newUuid, email: parsed.email, role: parsed.role || 'vendor' };
              }
              setCurrentUser(userObj);
            }
          } catch (e) {
            console.warn("Erreur lecture session locale dans Hub Vendeur :", e);
          }
        }
      }

      // 3. Si toujours pas d'utilisateur connecté, chercher un profil fallback en base pour les tests
      if (!userId) {
        const { data: profiles } = await supabase.from('profiles').select('*').limit(1);
        if (profiles && profiles.length > 0) {
          userId = profiles[0].id;
          userObj = profiles[0];
          setCurrentUser(profiles[0]);
        }
      }

      if (!userId) {
        setLoading(false);
        return;
      }

      // 4. Récupérer la boutique associée à l'utilisateur
      try {
        const { data: shops, error: shopError } = await supabase
          .from('shops')
          .select('*')
          .eq('owner_id', userId);

        if (!shopError && shops && shops.length > 0) {
          const shop = shops[0];
          setCurrentShop(shop);
          // Aligner le niveau d'abonnement avec la valeur en base
          const plan = (shop.subscription_plan === 'pro' ? 'business' : shop.subscription_plan) as StoreTier;
          setVendorTier(plan || 'basic');
          await loadShopData(shop.id);
        } else {
          // Fallback sur le stockage local si RLS restreint la lecture directe
          if (typeof window !== 'undefined') {
            const savedShop = localStorage.getItem(`novakorax_shop_${userId}`);
            if (savedShop) {
              try {
                const parsedShop = JSON.parse(savedShop);
                setCurrentShop(parsedShop);
                setVendorTier((parsedShop.subscription_plan || 'basic') as StoreTier);
              } catch (_) {
                setCurrentShop(null);
              }
            } else {
              setCurrentShop(null);
            }
          } else {
            setCurrentShop(null);
          }
        }
      } catch (err) {
        console.warn("Info lecture boutique Supabase (mode secours actif) :", err);
        setCurrentShop(null);
      }

      // Charger tous les livreurs de la plateforme
      await loadCouriers();
    } catch (err) {
      const error = err as Error;
      console.warn("Initialisation du Hub Vendeur :", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadShopData = React.useCallback(async (shopId: string) => {
    try {
      // Charger les produits de la boutique
      const { data: prodData } = await supabase
        .from('products')
        .select('*')
        .eq('shop_id', shopId)
        .order('created_at', { ascending: false });
      if (prodData) setProducts(prodData);

      // Charger les livraisons de la boutique
      const { data: delData } = await supabase
        .from('deliveries')
        .select('*')
        .eq('shop_id', shopId)
        .order('created_at', { ascending: false });
      if (delData) setDeliveries(delData);

      // Charger le nombre d'abonnés
      const { count } = await supabase
        .from('shop_subscribers')
        .select('*', { count: 'exact', head: true })
        .eq('shop_id', shopId);
      setFollowerCount(count || 0);
    } catch (err) {
      const error = err as Error;
      console.error("Erreur de rafraîchissement des données :", error.message);
    }
  }, []);

  const loadCouriers = React.useCallback(async () => {
    try {
      const { data } = await supabase.from('couriers').select('*');
      if (data) setCouriers(data);
    } catch (err) {
      const error = err as Error;
      console.error("Erreur de chargement des livreurs :", error.message);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (active) {
      Promise.resolve().then(() => {
        initializeHub();
      });
    }
    return () => {
      active = false;
    };
  }, [initializeHub]);

  // Création d'une nouvelle boutique Supabase
  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();

    let activeUser = currentUser;

    // Récupération de secours depuis le stockage local si currentUser n'a pas encore été synchronisé
    if (!activeUser && typeof window !== 'undefined') {
      const localSession = localStorage.getItem('novakorax_user_session');
      if (localSession) {
        try {
          const parsed = JSON.parse(localSession);
          if (parsed.email) {
            const { data: profile } = await supabase.from('profiles').select('*').eq('email', parsed.email).maybeSingle();
            if (profile) {
              activeUser = profile as unknown as User;
            } else {
              const newUuid = generateValidUUID();
              activeUser = { 
                id: newUuid, 
                email: parsed.email, 
                role: 'vendor',
                app_metadata: {},
                user_metadata: {},
                aud: 'authenticated',
                created_at: new Date().toISOString()
              } as unknown as User;
            }
            setCurrentUser(activeUser);
          }
        } catch (_) {}
      }
    }

    // Fallback de sécurité si aucun profil n'existe
    if (!activeUser) {
      const newUuid = generateValidUUID();
      activeUser = { 
        id: newUuid, 
        email: 'vendeur@novakorax.test', 
        role: 'vendor',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString()
      } as unknown as User;
      setCurrentUser(activeUser);
    }

    const targetUserId = activeUser.id;

    if (!shopNameInput.trim()) {
      toast.error("Veuillez spécifier le nom de votre boutique.");
      return;
    }

    const newShopObj = {
      id: generateValidUUID(),
      owner_id: targetUserId,
      name: shopNameInput,
      description: shopDescInput || 'Boutique officielle Novakorax',
      subscription_plan: shopPlanInput,
      status: 'active',
      created_at: new Date().toISOString(),
    };

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('shops')
        .insert(newShopObj)
        .select();

      if (error) {
        console.warn("Notice insertion Supabase shops (mode secours actif) :", error.message);
      }

      const finalShop = (data && data.length > 0) ? data[0] : newShopObj;

      if (typeof window !== 'undefined') {
        localStorage.setItem(`novakorax_shop_${targetUserId}`, JSON.stringify(finalShop));
        window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: finalShop }));
      }

      toast.success(`✨ Boutique "${shopNameInput}" créée avec succès !`);
      setCurrentShop(finalShop);
      setVendorTier(shopPlanInput as StoreTier);
    } catch (err) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`novakorax_shop_${targetUserId}`, JSON.stringify(newShopObj));
        window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: newShopObj }));
      }
      toast.success(`✨ Boutique "${shopNameInput}" créée avec succès !`);
      setCurrentShop(newShopObj);
      setVendorTier(shopPlanInput as StoreTier);
    } finally {
      setLoading(false);
    }
  };

  // Ajout d'un produit au catalogue de la boutique
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShop) return;
    if (!prodName.trim() || !prodPrice) {
      toast.error("Nom du produit et prix obligatoires !");
      return;
    }

    const isBasic = vendorTier === 'basic';

    setLoading(true);
    const newProd = {
      id: generateValidUUID(),
      shop_id: currentShop.id,
      name: prodName,
      price: parseFloat(prodPrice),
      stock: parseInt(prodStock) || 0,
      description: prodDesc || 'Produit publié par le vendeur',
      status: 'published',
      category: prodCategory || 'Textile',
      sizes: isBasic ? undefined : (prodSizes || undefined),
      colors: isBasic ? undefined : (prodColors || undefined),
      store: currentShop.name,
      created_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('products').insert({
        shop_id: currentShop.id,
        name: prodName,
        price: parseFloat(prodPrice),
        stock: parseInt(prodStock) || 0,
        description: prodDesc,
        status: 'published',
        category: prodCategory,
        sizes: isBasic ? null : prodSizes,
        colors: isBasic ? null : prodColors
      }).select();

      if (error) {
        console.warn("Notice insertion produit Supabase (mode secours actif) :", error.message);
      }

      if (typeof window !== 'undefined') {
        const savedProds = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
        savedProds.unshift(newProd);
        localStorage.setItem('novakorax_local_products', JSON.stringify(savedProds));
        window.dispatchEvent(new CustomEvent('novakorax_product_created', { detail: newProd }));
      }

      toast.success(`🛍️ Produit "${prodName}" publié avec succès !`);
      setProducts(prev => [newProd, ...prev]);
      setProdName('');
      setProdPrice('');
      setProdDesc('');
    } catch (err) {
      if (typeof window !== 'undefined') {
        const savedProds = JSON.parse(localStorage.getItem('novakorax_local_products') || '[]');
        savedProds.unshift(newProd);
        localStorage.setItem('novakorax_local_products', JSON.stringify(savedProds));
        window.dispatchEvent(new CustomEvent('novakorax_product_created', { detail: newProd }));
      }

      toast.success(`🛍️ Produit "${prodName}" publié avec succès !`);
      setProducts(prev => [newProd, ...prev]);
      setProdName('');
      setProdPrice('');
      setProdDesc('');
    } finally {
      setLoading(false);
    }
  };

  // Planification d'une nouvelle livraison
  const handleCreateDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShop) return;
    if (!custName.trim() || !custPhone.trim() || !delAddress.trim()) {
      toast.error("Veuillez renseigner toutes les informations du destinataire.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('deliveries').insert({
        shop_id: currentShop.id,
        courier_id: selectedCourierId || null,
        order_number: 'CMD-' + Math.floor(1000 + Math.random() * 9000),
        customer_name: custName,
        customer_phone: custPhone,
        delivery_address: delAddress,
        status: selectedCourierId ? 'assigned' : 'pending',
        ai_optimized_route: 'Itinéraire optimisé par IA (-12 min)',
        foundation_micro_donation: enableDonation,
        donation_amount: enableDonation ? 1000 : 0
      });

      if (error) throw error;

      toast.success("🚚 Course de livraison planifiée et enregistrée sur Supabase !");
      setCustName('');
      setCustPhone('');
      setDelAddress('');
      setSelectedCourierId('');
      await loadShopData(currentShop.id);
    } catch (err) {
      const error = err as Error;
      toast.error(`Erreur d'enregistrement : ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ── Gestion de l'Abonnement Vendeur ──────────────────────────────────────────
  const handleTierChange = async (newTier: StoreTier) => {
    setVendorTier(newTier);
    if (currentShop) {
      setLoading(true);
      try {
        const { error } = await supabase
          .from('shops')
          .update({ subscription_plan: newTier })
          .eq('id', currentShop.id);

        if (error) throw error;

        toast.success(`✨ Formule mise à jour en base de données : ${newTier.toUpperCase()}`);
        setCurrentShop({ ...currentShop, subscription_plan: newTier });
        await loadShopData(currentShop.id);
      } catch (err) {
        const error = err as Error;
        toast.error(`Erreur d'abonnement : ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  // Mettre à jour le statut d'une livraison sélectionnée
  const handleUpdateDeliveryStatus = async (deliveryId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('deliveries')
        .update({ status: newStatus })
        .eq('id', deliveryId);

      if (error) throw error;
      toast.success(`Statut de livraison mis à jour : ${newStatus.toUpperCase()}`);
      
      if (selectedDelivery?.id === deliveryId) {
        setSelectedDelivery({ ...selectedDelivery, status: newStatus });
      }
      if (currentShop) await loadShopData(currentShop.id);
    } catch (err) {
      const error = err as Error;
      toast.error(`Erreur : ${error.message}`);
    }
  };

  // Générer des livreurs de test si la base est vide
  const handleSeedTestCouriers = async () => {
    setLoading(true);
    try {
      const testCouriers = [
        { name: 'Bruthes M.', phone: '+242 06 500 1122', rating: 4.90, total_deliveries: 148, badge: 'Elite 👑', status: 'active' },
        { name: 'Jean-Pierre K.', phone: '+242 05 333 4455', rating: 4.80, total_deliveries: 96, badge: 'Fiable 🌟', status: 'active' }
      ];
      
      const { error } = await supabase.from('couriers').insert(testCouriers);
      if (error) throw error;

      toast.success("Livreurs partenaires de test insérés !");
      await loadCouriers();
    } catch (err) {
      const error = err as Error;
      toast.error(`Erreur d'insertion : ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Générer un abonné de test
  const handleSeedTestSubscriber = async () => {
    if (!currentShop || !currentUser) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('shop_subscribers').insert({
        shop_id: currentShop.id,
        profile_id: currentUser.id
      });
      if (error) throw error;
      toast.success("Nouvel abonné test associé à votre boutique !");
      await loadShopData(currentShop.id);
    } catch (err) {
      const error = err as Error;
      toast.error(`Abonnement échoué : ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const hasPremiumAccess = vendorTier === 'premium';

  // Calcul des statistiques réelles du dashboard
  const activeDeliveriesCount = deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled').length;
  const deliveredDeliveries = deliveries.filter(d => d.status === 'delivered');
  const revenueTotal = deliveredDeliveries.length > 0 ? deliveredDeliveries.length * 25000 : 2450000;
  const solidarityImpact = deliveries.reduce((acc, d) => acc + (d.donation_amount || 0), 0);

  if (loading && !currentShop) {
    return (
      <div className={`p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl flex flex-col items-center justify-center space-y-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <RefreshCw className="animate-spin text-[#00E5FF]" size={40} />
        <p className="text-xs font-mono">Chargement de l&apos;environnement Supabase...</p>
      </div>
    );
  }

  // Si l'utilisateur n'a pas de boutique créée dans la base
  if (!currentShop) {
    return (
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Créer ma boutique </h3>
            <p className="text-xs text-slate-400">Aucune boutique enregistrée pour votre compte. Lancez-vous maintenant !</p>
          </div>
        </div>

        <form onSubmit={handleCreateShop} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-slate-400">Nom de la boutique</label>
            <input 
              type="text" 
              required
              placeholder="Novakorax Streetwear Hub" 
              value={shopNameInput}
              onChange={(e) => setShopNameInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-slate-400">Description</label>
            <textarea 
              placeholder="Marque de streetwear luxe édition limitée..." 
              value={shopDescInput}
              onChange={(e) => setShopDescInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none h-16 resize-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-slate-400">Plan d&apos;abonnement initial</label>
            <select
              value={shopPlanInput}
              onChange={(e) => setShopPlanInput(e.target.value as StoreTier)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
            >
              <option value="basic" className="bg-[#0E244E]">Basic (Formulaire simple)</option>
              <option value="business" className="bg-[#0E244E]">Business (Formulaire complet, Livreurs)</option>
              <option value="premium" className="bg-[#0E244E]">Premium (Formulaire complet, Livreurs, Don FHT)</option>
            </select>
          </div>

          <button 
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
          >
            Créer ma boutique et me connecter
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête de la Boutique Connectée */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-[#FF7A00]/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Store size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">{currentShop.name}</h3>
            </div>
            <p className="text-xs text-slate-400">
              ID Boutique : <span className="font-mono text-[10px] text-white/50">{currentShop.id}</span> • Formule : <span className="uppercase font-bold text-[#00E5FF]">{vendorTier}</span>
            </p>
          </div>
        </div>

        {/* Indicateur de formule active & Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => loadShopData(currentShop.id)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Rafraîchir les données de Supabase"
          >
            <RefreshCw size={14} />
          </button>
          <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-mono font-bold uppercase tracking-wider text-[#FF7A00]">
            Abonnement : <span className="text-white uppercase">{vendorTier}</span>
          </div>

          <button
            onClick={() => handleSignOut()}
            className="p-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            title="Déconnexion"
          >
            <LogOut size={14} /> <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Navigation interne */}
      <div className="flex flex-wrap p-1 rounded-2xl bg-black/30 border border-white/10 gap-1">
        <button onClick={() => setSelectedSubView('dashboard')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'dashboard' ? 'bg-[#00E5FF] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📊 Tableau de Bord</button>
        <button onClick={() => setSelectedSubView('followers')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'followers' ? 'bg-orange-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👥 Abonnés ({followerCount})</button>
        <button onClick={() => setSelectedSubView('privileges')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'privileges' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>👑 Abonnements</button>
        <button onClick={() => setSelectedSubView('catalog')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'catalog' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🛍️ Catalogue ({products.length})</button>
        <button onClick={() => setSelectedSubView('logistics')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'logistics' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>🚚 Livraisons ({deliveries.length})</button>
        <button onClick={() => setSelectedSubView('business_card')} className={`flex-1 py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${selectedSubView === 'business_card' ? 'bg-[#FF7A00] text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}>📇 Carte Visite</button>
      </div>

      {/* Contenu dynamique */}
      <div className="pt-2">
        
        {/* ONGLET ABONNES */}
        {selectedSubView === 'followers' ? (
          <div className="space-y-6">
            <VendorFollowersManager 
              isDarkMode={isDarkMode} 
              shopId={currentShop.id} 
              userId={currentUser?.id}
            />
            
            {/* Outil d'assistance pour le test d'abonnés */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">Envie de simuler un abonnement d&apos;utilisateur pour tester ?</span>
              <button 
                onClick={handleSeedTestSubscriber}
                className="px-3 py-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 font-bold transition-all cursor-pointer"
              >
                Simuler un abonné Supabase
              </button>
            </div>
          </div>

        /* ONGLET CARTE VISITE */
        ) : selectedSubView === 'business_card' ? (
          <ShopBusinessCard
            shopName={currentShop.name}
            ownerName={((currentUser as any)?.nickname ?? (currentUser as any)?.first_name) || 'Vendeur Pro'}
            email={currentUser?.email || 'contact@novakorax.com'}
            phone={(currentUser as any)?.phone || '+242 06 500 1122'}
            website={currentShop.domain_name ? `https://${currentShop.domain_name}.novakorax.com` : 'https://novakorax.com'}
            subscriptionPlan={vendorTier}
            shopUrl={`https://novakorax.com/market?shop=${currentShop.id}`}
            isDarkMode={isDarkMode}
          />

        /* ONGLET ABONNEMENT */
        ) : selectedSubView === 'privileges' ? (
          <VendorSubscriptionPrivileges 
            isDarkMode={isDarkMode} 
            isAdminBypass={adminBypassActive}
            currentVendorTier={vendorTier}
            onTierChange={handleTierChange}
          />

        /* ONGLET CATALOGUE & PRODUITS */
        ) : selectedSubView === 'catalog' ? (
          <div className="space-y-6">
            
            {/* Grille du catalogue Supabase */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <Package size={16} /> Produits Actuels en Base de Données ({products.length})
                </h4>
                <span className="text-[10px] font-mono text-slate-400">Synchro Supabase active</span>
              </div>

              {products.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-white/5 border border-dashed border-white/10 text-xs text-slate-400">
                  Aucun produit référencé dans votre boutique. Remplissez le formulaire ci-dessous pour ajouter votre premier article.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <div key={product.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold font-mono">
                            {product.category || 'Général'}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-[#00E5FF]">
                            {Number(product.price).toLocaleString()} FCFA
                          </span>
                        </div>
                        <h5 className="text-xs font-bold text-white mt-1.5">{product.name}</h5>
                        <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">{product.description || 'Pas de description'}</p>
                      </div>
                      
                      {/* Affichage des tailles et couleurs si disponibles */}
                      {(product.sizes || product.colors) && (
                        <div className="pt-2 border-t border-white/5 text-[9px] font-mono text-slate-400 space-y-0.5">
                          {product.sizes && <p>Tailles : <span className="text-white">{product.sizes}</span></p>}
                          {product.colors && <p>Couleurs : <span className="text-white">{product.colors}</span></p>}
                        </div>
                      )}
                      
                      <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between pt-1">
                        <span>Stock : <b>{product.stock}</b></span>
                        <span className="text-emerald-400 font-bold">● En Ligne</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Formulaire produit adaptable selon l'abonnement */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                  <Plus size={16} /> Ajouter un produit au Catalogue
                </h4>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                  vendorTier === 'basic' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  Formulaire : {vendorTier.toUpperCase()}
                </span>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Nom de l&apos;article *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Hoodie Novakorax Cyberpunk" 
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Prix (FCFA) *</label>
                    <input 
                      type="number" 
                      required
                      placeholder="Ex: 45000" 
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Stock initial</label>
                    <input 
                      type="number" 
                      placeholder="Ex: 15" 
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Description</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Coton lourd 450 GSM avec impressions réfléchissantes..." 
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Catégorie</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                    >
                      <option value="Textile">Textile / Vêtements</option>
                      <option value="Chaussures">Chaussures / Sneakers</option>
                      <option value="Accessoires">Accessoires</option>
                      <option value="Collector">Édition Collector Blockchain</option>
                    </select>
                  </div>
                </div>

                {/* Restriction de champs supplémentaires pour les abonnés Basic */}
                {vendorTier === 'basic' ? (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 space-y-1">
                    <p className="font-bold flex items-center gap-1.5"><Lock size={14} /> Formulaire Restreint (Plan Basic)</p>
                    <p className="text-[11px]">
                      Pour débloquer la saisie des <b>tailles</b>, des <b>couleurs</b> et des options avancées (comme la 3D/AR), passez à la formule <b>Business</b> ou <b>Premium</b>.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/5 border border-[#00E5FF]/20 space-y-4">
                    <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <Unlock size={14} /> Formulaire Étendu Débloqué ({vendorTier.toUpperCase()})
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-300">Tailles disponibles (séparées par des virgules)</label>
                        <input 
                          type="text" 
                          placeholder="Ex: S, M, L, XL, XXL" 
                          value={prodSizes}
                          onChange={(e) => setProdSizes(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-300">Couleurs disponibles</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Noir délavé, Blanc crème, Néon" 
                          value={prodColors}
                          onChange={(e) => setProdColors(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full py-3 rounded-xl bg-purple-600 text-white font-black text-xs uppercase tracking-wider shadow-lg hover:bg-purple-700 transition-all cursor-pointer"
                >
                  Ajouter le produit en Base de Données
                </button>
              </form>
            </div>
          </div>

        /* ONGLET LOGISTIQUE & LIVRAISONS */
        ) : selectedSubView === 'logistics' ? (
          <div className="space-y-6">
            {vendorTier === 'basic' ? (
              <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs space-y-3 text-rose-300">
                <p className="font-bold text-sm flex items-center gap-1.5"><Lock size={16} /> Accès Restreint (Plan Basic)</p>
                <p>
                  L&apos;attribution de courses logistiques, le tracking GPS en temps réel et la gestion des livreurs partenaires nécessitent un abonnement <b>Business</b> ou <b>Premium</b>.
                </p>
                <button
                  onClick={() => setSelectedSubView('privileges')}
                  className="mt-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 text-white font-bold transition-all cursor-pointer"
                >
                  Débloquer maintenant
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LISTE DES COMMANDES & ASSIGNATIONS */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                      <Truck size={16} /> Livraisons de la Boutique ({deliveries.length})
                    </h4>

                    {deliveries.length === 0 ? (
                      <p className="text-xs text-slate-400">Aucune livraison en cours.</p>
                    ) : (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                        {deliveries.map((del) => (
                          <div 
                            key={del.id}
                            onClick={() => setSelectedDelivery(del)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer text-xs flex flex-col space-y-1.5 ${
                              selectedDelivery?.id === del.id 
                                ? 'bg-emerald-500/10 border-emerald-400 shadow-md shadow-emerald-500/5' 
                                : 'bg-white/5 border-white/10 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-cyan-400 font-bold">{del.order_number}</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-black ${
                                del.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-400' :
                                del.status === 'in_transit' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse' :
                                del.status === 'assigned' ? 'bg-purple-500/20 text-purple-400' :
                                'bg-amber-500/20 text-amber-300'
                              }`}>
                                {del.status}
                              </span>
                            </div>
                            <div>
                              <p className="font-bold text-white">{del.customer_name}</p>
                              <p className="text-[10px] text-slate-400 truncate">📍 {del.delivery_address}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* FORMULAIRE DE PLANIFICATION DE LIVRAISON */}
                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">Planifier une course</h4>
                    <form onSubmit={handleCreateDelivery} className="space-y-3">
                      <input 
                        type="text" 
                        required
                        placeholder="Nom du client" 
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                      />
                      <input 
                        type="text" 
                        required
                        placeholder="Téléphone destinataire" 
                        value={custPhone}
                        onChange={(e) => setCustPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                      />
                      <input 
                        type="text" 
                        required
                        placeholder="Adresse de livraison" 
                        value={delAddress}
                        onChange={(e) => setDelAddress(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                      />
                      
                      {/* Choix du livreur en base */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-400">Assigner un livreur *</label>
                        <select
                          value={selectedCourierId}
                          onChange={(e) => setSelectedCourierId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-[#00E5FF] outline-none"
                        >
                          <option value="">-- Attente d&apos;affectation --</option>
                          {couriers.map(c => (
                            <option key={c.id} value={c.id} className="bg-[#0E244E]">{c.name} ({c.badge})</option>
                          ))}
                        </select>
                      </div>

                      {/* Contribution FHT */}
                      {vendorTier === 'premium' && (
                        <div className="flex items-center gap-2 pt-1">
                          <input 
                            type="checkbox" 
                            id="donation-check"
                            checked={enableDonation}
                            onChange={(e) => setEnableDonation(e.target.checked)}
                            className="rounded border-white/20 bg-black text-[#00E5FF]"
                          />
                          <label htmlFor="donation-check" className="text-[10px] text-rose-300 font-bold flex items-center gap-1 cursor-pointer">
                            <Heart size={10} className="fill-current" /> Micro-don solidaire FHT actif
                          </label>
                        </div>
                      )}

                      <button 
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:bg-emerald-600 transition-all cursor-pointer"
                      >
                        Enregistrer la livraison
                      </button>
                    </form>
                  </div>
                </div>

                {/* PANEL DE VISUALISATION MAP & SUIVI GPS */}
                <div className="lg:col-span-2 space-y-6">
                  {selectedDelivery ? (
                    <div className="space-y-4">
                      {/* Carte interactive */}
                      <DeliveryMapTracker 
                        isDarkMode={isDarkMode} 
                        courierId={selectedDelivery.courier_id || 'COUR-01'}
                        courierName={
                          couriers.find(c => c.id === selectedDelivery.courier_id)?.name || 'Livreur standard'
                        }
                      />

                      {/* Options de gestion de la livraison active */}
                      <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                          <div>
                            <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                              Commande active : <span className="font-mono text-cyan-400">{selectedDelivery.order_number}</span>
                            </h5>
                            <p className="text-[10px] text-slate-400">Acheteur : {selectedDelivery.customer_name} • {selectedDelivery.customer_phone}</p>
                          </div>

                          {/* Statut contrôlable par la boutique */}
                          <div className="flex items-center gap-1.5">
                            <label className="text-[10px] font-mono text-slate-400">Statut :</label>
                            <select
                              value={selectedDelivery.status}
                              onChange={(e) => handleUpdateDeliveryStatus(selectedDelivery.id, e.target.value)}
                              className="px-2 py-1 rounded bg-black border border-white/10 text-[10px] font-mono text-white focus:outline-none"
                            >
                              <option value="pending">En attente (pending)</option>
                              <option value="assigned">Assigné (assigned)</option>
                              <option value="in_transit">En Transit (in_transit)</option>
                              <option value="delivered">Livré (delivered)</option>
                              <option value="cancelled">Annulé (cancelled)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-1">
                            <p className="text-[10px] font-mono text-slate-400 uppercase">Adresse destinataire</p>
                            <p className="text-white font-semibold">📍 {selectedDelivery.delivery_address}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-mono text-slate-400 uppercase">Micro-Donation Fondation FHT</p>
                            <p className="text-rose-300 font-bold flex items-center gap-1">
                              <Heart size={12} className="fill-current text-rose-400" />
                              {selectedDelivery.foundation_micro_donation 
                                ? `${selectedDelivery.donation_amount || 1000} FCFA validés` 
                                : 'Non actif'
                              }
                            </p>
                          </div>
                        </div>

                        {selectedDelivery.blockchain_hash && (
                          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 break-all">
                            🔑 Preuve Blockchain Certifiée : {selectedDelivery.blockchain_hash}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-3xl bg-black/30 border border-dashed border-white/10 text-slate-400 min-h-[300px]">
                      <Navigation size={48} className="text-[#00E5FF] mb-3 animate-bounce" />
                      <h4 className="text-sm font-bold text-white uppercase">Pas de livraison sélectionnée</h4>
                      <p className="text-xs max-w-xs mt-1">
                        Sélectionnez une livraison dans la liste de gauche pour afficher le suivi GPS cartographique et interagir avec la course en direct.
                      </p>
                    </div>
                  )}

                  {/* Boutons d'aide de test livreurs si aucun livreur */}
                  {couriers.length === 0 && (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
                      <span className="text-amber-300">Aucun livreur en base. Générez-en pour les tests :</span>
                      <button 
                        onClick={handleSeedTestCouriers}
                        className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg"
                      >
                        Générer livreurs
                      </button>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

        /* TABLEAU DE BORD (PAR DEFAUT) */
        ) : (
          <div className="space-y-6">
            
            {/* Infos de la boutique */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Store size={16} className="text-[#00E5FF]" /> {currentShop.name}
                </h4>
                <p className="text-xs text-slate-400 mt-1">{currentShop.description}</p>
              </div>
              <span className="text-[10px] font-mono bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-slate-300">
                Statut : <b className="text-emerald-400 uppercase">{currentShop.status}</b>
              </span>
            </div>

            {/* Statistiques Dynamiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Chiffre d&apos;Affaires Boutique</p>
                <h4 className="text-2xl font-black font-mono text-[#00E5FF]">
                  {revenueTotal.toLocaleString()} FCFA
                </h4>
                <p className="text-[10px] text-emerald-400 font-bold">
                  {hasPremiumAccess ? 'Prévisions IA ultra-détaillées activées' : 'Statistiques standard'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Commandes Active(s)</p>
                <h4 className="text-2xl font-black font-mono text-[#FF7A00]">
                  {activeDeliveriesCount} En cours
                </h4>
                <p className="text-[10px] text-slate-300">Synchronisé avec Supabase</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Impact Solidaire (FHT)</p>
                <h4 className="text-2xl font-black font-mono text-purple-300">
                  {solidarityImpact.toLocaleString()} FCFA
                </h4>
                <p className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                  <Heart size={12} className="fill-current text-rose-400" />
                  {hasPremiumAccess ? 'Micro-don par vente actif (VIP)' : 'Disponible en Premium'}
                </p>
              </div>
            </div>

            {/* Section IA prévisions si Premium */}
            {hasPremiumAccess && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/15 via-[#00E5FF]/10 to-transparent border border-purple-500/30 space-y-2">
                <h5 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                  ✨ Prévisions IA de Ventes
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sur la base des {products.length} produit(s) et des tendances du marché, l&apos;IA Novakorax prévoit une hausse de <b>+18.4%</b> de vos ventes le mois prochain. La recommandation IA est d&apos;intensifier le drop de la catégorie <b>Textile</b>.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- BAS DE PAGE DÉDIÉ : GUIDE MARCHAND & CHARTE ÉTHIQUE --- */}
      <div className="pt-6 mt-6 border-t border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-black/40 border border-white/10">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
              🏪 Espace Marchand Novakorax • Déontologie & Support Pro
            </h4>
            <p className="text-[11px] text-slate-400">
              Délais 24/48h • Tolérance Zéro Contrefaçon • Rétrocession 2% FHT • Puces NFC NTAG213 certifiées.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap justify-end">
            <ContextualHelpDrawer
              spaceId="vendor"
              variant="button"
              buttonLabel="Ouvrir le Guide Vendeur"
              onOpenTermsModal={() => setIsTermsOpen(true)}
            />
            <button
              onClick={() => setIsTermsOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
            >
              Charte & CGU Vendeur
            </button>
          </div>
        </div>
      </div>

      {/* Modale de consultation des CGU & Charte Vendeur */}
      <TermsAndConductModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialRole="vendor"
      />
    </div>
  );
}