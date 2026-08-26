'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShoppingCart, Users, Trash2, ShieldCheck, CreditCard, Lock, Share2, LogIn, UserPlus, Key } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  store: string;
  image: string;
  addedBy: string;
};

type Participant = {
  userId: string;
  name: string;
  role: 'host' | 'guest';
  active: boolean;
};

type CollaborativeCartProps = {
  isDarkMode: boolean;
};

export default function CollaborativeCart({ isDarkMode }: CollaborativeCartProps) {
  // Identité locale
  const [myUserId, setMyUserId] = useState<string>('');
  const [myName, setMyName] = useState<string>('');
  const [myRole, setMyRole] = useState<'host' | 'guest'>('guest');

  // État de la session collaborative
  const [activeSession, setActiveSession] = useState<boolean>(false);
  const [sessionCode, setSessionCode] = useState<string>('');
  const [cartId, setCartId] = useState<string>('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // États des formulaires
  const [inputCode, setInputCode] = useState<string>('');
  const [inputName, setInputName] = useState<string>('');
  const [showJoinForm, setShowJoinForm] = useState<boolean>(false);
  
  // Vérification de la configuration de Supabase
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(true);

  // Initialisation de l'identité et détection de l'URL d'invitation
  useEffect(() => {
    // Générer ou charger un ID utilisateur unique
    let userId = sessionStorage.getItem('novakorax_collab_user_id');
    if (!userId) {
      userId = `user-${Math.random().toString(36).substring(2, 9)}`;
      sessionStorage.setItem('novakorax_collab_user_id', userId);
    }
    setMyUserId(userId);

    const savedName = localStorage.getItem('novakorax_user_name') || sessionStorage.getItem('novakorax_collab_user_name');
    if (savedName) {
      setMyName(savedName);
    }

    // Vérifier si Supabase possède une clé d'API valide
    // Si la clé n'est pas fournie, Supabase lèvera une exception à l'initialisation ou aura une valeur vide
    const hasKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== '';
    if (!hasKey) {
      setIsSupabaseConfigured(false);
    }

    const params = new URLSearchParams(window.location.search);
    const codeFromUrl = params.get('collabCode');
    if (codeFromUrl) {
      setInputCode(codeFromUrl);
      setShowJoinForm(true);
      toast.info(`🔗 Code d'invitation détecté : ${codeFromUrl}`);
    }
  }, []);

  // Synchronisation en temps réel via Supabase
  useEffect(() => {
    if (!sessionCode || !cartId || !isSupabaseConfigured) return;

    // 1. Charger les participants et articles initiaux
    fetchCartDetails(cartId);

    // 2. Écouter les changements en direct via Supabase Realtime
    const itemsChannel = supabase
      .channel(`realtime_cart_${cartId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cart_items', filter: `cart_id=eq.${cartId}` },
        () => {
          fetchCartItems(cartId);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cart_participants', filter: `cart_id=eq.${cartId}` },
        () => {
          fetchCartParticipants(cartId);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'carts', filter: `id=eq.${cartId}` },
        (payload) => {
          if (payload.new.status === 'completed') {
            toast.success("🚀 L'Hôte a finalisé le paiement ! Commande en cours de traitement...");
            setActiveSession(false);
            setSessionCode('');
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(itemsChannel);
    };
  }, [sessionCode, cartId, isSupabaseConfigured]);

  // Fonction pour tout recharger
  const fetchCartDetails = async (cid: string) => {
    await fetchCartParticipants(cid);
    await fetchCartItems(cid);
  };

  // Récupérer les participants connectés
  const fetchCartParticipants = async (cid: string) => {
    try {
      const { data, error } = await supabase
        .from('cart_participants')
        .select(`
          user_id,
          users!user_id (
            name,
            role
          )
        `)
        .eq('cart_id', cid);

      if (error) throw error;

      // Détecter l'hôte de la session
      const { data: cartData } = await supabase
        .from('carts')
        .select('host_user_id')
        .eq('id', cid)
        .single();

      const formatted: Participant[] = (data || []).map((p: any) => ({
        userId: p.user_id,
        name: p.users?.name || 'Co-acheteur',
        role: p.user_id === cartData?.host_user_id ? 'host' : 'guest',
        active: true // Statut actif par défaut via RLS
      }));

      setParticipants(formatted);

      // Mettre à jour mon rôle
      const me = formatted.find(p => p.userId === myUserId);
      if (me) {
        setMyRole(me.role);
      }
    } catch (e) {
      console.error("Erreur de récupération des participants:", e);
    }
  };

  // Récupérer les articles du panier collaboratif
  const fetchCartItems = async (cid: string) => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          quantity,
          price_at_add,
          users!user_id (
            name
          )
        `)
        .eq('cart_id', cid);

      if (error) throw error;

      // Traduire les données Supabase au format attendu par la UI
      const formattedItems: CartItem[] = (data || []).map((item: any) => ({
        id: item.id,
        name: `Produit Ref #${item.product_id.substring(0, 5)}`, // Simulation nom produit
        price: Number(item.price_at_add),
        quantity: item.quantity,
        store: 'Boutique Partenaire',
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
        addedBy: item.users?.name || 'Inconnu'
      }));

      setCartItems(formattedItems);
    } catch (e) {
      console.error("Erreur de récupération des articles:", e);
    }
  };

  // 1. Initialiser une session en tant qu'Hôte dans Supabase
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = inputName.trim() || 'Hôte Anonyme';
    setMyName(finalName);
    sessionStorage.setItem('novakorax_collab_user_name', finalName);

    if (!isSupabaseConfigured) {
      // Fallback local hors ligne pour démo si Supabase non configuré
      runLocalFallbackSession(finalName);
      return;
    }

    try {
      // S'assurer que notre compte utilisateur existe en base
      await supabase.from('users').upsert({ id: myUserId, email: `${myUserId}@novakorax.com`, name: finalName, role: 'user' });

      // Générer le token de partage et le panier
      const newCode = `NKX-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      
      const { data: cartData, error: cartError } = await supabase
        .from('carts')
        .insert({
          host_user_id: myUserId,
          is_collective: true,
          share_token: newCode,
          status: 'active'
        })
        .select()
        .single();

      if (cartError) throw cartError;

      // M'inscrire en tant que participant
      await supabase.from('cart_participants').insert({
        cart_id: cartData.id,
        user_id: myUserId
      });

      // Importer les articles du panier classique existant localement
      const savedLocalCart = localStorage.getItem('novakorax_user_cart');
      if (savedLocalCart) {
        try {
          const parsed = JSON.parse(savedLocalCart);
          const itemsToInsert = parsed.map((item: any) => ({
            cart_id: cartData.id,
            user_id: myUserId,
            product_id: item.id || 'prod-default',
            quantity: item.quantity,
            price_at_add: item.price
          }));
          
          await supabase.from('cart_items').insert(itemsToInsert);
        } catch (err) {
          console.error("Erreur d'import du panier local", err);
        }
      }

      setCartId(cartData.id);
      setSessionCode(newCode);
      setMyRole('host');
      setActiveSession(true);
      toast.success(`🎉 Panier Collaboratif Supabase ${newCode} créé !`);

      // Mettre à jour l'URL de partage
      const newUrl = `${window.location.origin}${window.location.pathname}?collabCode=${newCode}`;
      window.history.pushState({}, '', `${window.location.pathname}?collabCode=${newCode}`);
    } catch (err: any) {
      toast.error(`Erreur d'initialisation Supabase : ${err.message}`);
    }
  };

  // 2. Rejoindre une session dans Supabase
  const handleJoinSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = inputCode.trim().toUpperCase();
    const finalName = inputName.trim() || 'Co-acheteur';

    if (!cleanCode) {
      toast.error("Veuillez saisir un code de session valide !");
      return;
    }

    if (!isSupabaseConfigured) {
      runLocalFallbackJoin(cleanCode, finalName);
      return;
    }

    try {
      // Enregistrer mon utilisateur
      await supabase.from('users').upsert({ id: myUserId, email: `${myUserId}@novakorax.com`, name: finalName, role: 'user' });

      // Trouver le panier correspondant
      const { data: cartData, error: cartError } = await supabase
        .from('carts')
        .select('id')
        .eq('share_token', cleanCode)
        .eq('status', 'active')
        .single();

      if (cartError || !cartData) {
        toast.error("Panier introuvable ou déjà clôturé.");
        return;
      }

      // S'inscrire
      const { error: joinError } = await supabase
        .from('cart_participants')
        .upsert({
          cart_id: cartData.id,
          user_id: myUserId
        });

      if (joinError) throw joinError;

      setCartId(cartData.id);
      setSessionCode(cleanCode);
      setMyRole('guest');
      setActiveSession(true);
      toast.success(`⚡ Connecté au panier Supabase ${cleanCode} !`);

      window.history.pushState({}, '', `${window.location.pathname}?collabCode=${cleanCode}`);
    } catch (err: any) {
      toast.error(`Erreur de connexion : ${err.message}`);
    }
  };

  // Fallback Local (si Supabase n'est pas configuré localement)
  const runLocalFallbackSession = (name: string) => {
    const fakeCode = `DEMO-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setSessionCode(fakeCode);
    setMyRole('host');
    setActiveSession(true);
    setParticipants([{ userId: myUserId, name, role: 'host', active: true }]);
    toast.warning("⚠️ Mode démo (Sans Supabase) : Données locales simulées.");
  };

  const runLocalFallbackJoin = (code: string, name: string) => {
    setSessionCode(code);
    setMyRole('guest');
    setActiveSession(true);
    setParticipants([
      { userId: 'fake-host', name: 'Malonga (Hôte)', role: 'host', active: true },
      { userId: myUserId, name, role: 'guest', active: true }
    ]);
    setCartItems([
      { id: 'f-1', name: 'Veste Bomber Cyberpunk', price: 65000, quantity: 1, store: 'STORE LAB', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80', addedBy: 'Malonga' }
    ]);
    toast.warning("⚠️ Mode démo (Sans Supabase) : Connexion simulée localement.");
  };

  // Actions de modification en base de données
  const handleUpdateQuantity = async (itemId: string, delta: number) => {
    if (!isSupabaseConfigured) {
      setCartItems(cartItems.map(i => i.id === itemId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
      return;
    }

    try {
      const currentItem = cartItems.find(i => i.id === itemId);
      if (!currentItem) return;

      const newQty = Math.max(1, currentItem.quantity + delta);

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQty })
        .eq('id', itemId);

      if (error) throw error;
    } catch (e: any) {
      toast.error(`Erreur de mise à jour : ${e.message}`);
    }
  };

  const handleRemoveItem = async (itemId: string, itemName: string) => {
    if (!isSupabaseConfigured) {
      setCartItems(cartItems.filter(i => i.id !== itemId));
      toast.error(`🗑️ "${itemName}" supprimé.`);
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      toast.error(`🗑️ "${itemName}" retiré.`);
    } catch (e: any) {
      toast.error(`Erreur de suppression : ${e.message}`);
    }
  };

  const handleLeaveSession = async () => {
    if (isSupabaseConfigured && activeSession) {
      try {
        await supabase
          .from('cart_participants')
          .delete()
          .eq('cart_id', cartId)
          .eq('user_id', myUserId);
      } catch (e) {
        console.error(e);
      }
    }
    setActiveSession(false);
    setSessionCode('');
    window.history.replaceState({}, document.title, window.location.pathname);
    toast.info("Session collaborative quittée.");
  };

  const handleCheckout = async () => {
    if (myRole !== 'host') {
      toast.error("🔒 Seul l'Hôte peut finaliser l'achat.");
      return;
    }

    if (!isSupabaseConfigured) {
      toast.success("🚀 Paiement de démonstration finalisé !");
      setActiveSession(false);
      setSessionCode('');
      return;
    }

    try {
      // Clôturer le panier dans Supabase
      const { error } = await supabase
        .from('carts')
        .update({ status: 'completed' })
        .eq('id', cartId);

      if (error) throw error;

      toast.success("🚀 Commande groupée validée et payée avec succès !");
      setActiveSession(false);
      setSessionCode('');
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (e: any) {
      toast.error(`Erreur de validation : ${e.message}`);
    }
  };

  const totalAmount = cartItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  // Rendu Accueil / Connexion
  if (!activeSession) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-8 animate-fadeIn pb-12 text-white">
        {!isSupabaseConfigured && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-400 font-mono">
            ⚠️ **MODE DEMONSTRATION LOCAL** : Aucun fichier `.env.local` configuré avec `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Les paniers ci-dessous utiliseront une simulation en mémoire de stockage locale. Pour connecter votre base réelle, configurez votre fichier d'environnement.
          </div>
        )}

        <div className={`p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
          isDarkMode ? 'bg-[#0E244E]/95 border-[#00E5FF]/20' : 'bg-slate-900 border-[#00E5FF]/20'
        }`}>
          <div className="flex items-center gap-4 border-b border-white/10 pb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
              <ShoppingCart size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider text-white">Panier Collaboratif NOVAKORAX</h3>
              <p className="text-xs text-slate-400">Faites vos courses en direct à plusieurs et partagez vos frais instantanément.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 pt-2">
            {/* Créer un Panier */}
            <form onSubmit={handleCreateSession} className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 hover:border-[#FF7A00]/30 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#FF7A00]">
                  <UserPlus size={18} /> Créer une session
                </div>
                <p className="text-xs text-slate-400">Importez votre panier actuel et invitez des collaborateurs à y ajouter ou modifier des produits.</p>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Votre Nom d'Hôte :</label>
                  <input
                    type="text"
                    required
                    value={inputName}
                    onChange={(e) => setInputName(e.target.value)}
                    placeholder="Ex: Malonga"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs focus:outline-none focus:border-[#FF7A00] text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer hover:scale-[1.02] transition-all shadow-[0_0_15px_rgba(255,122,0,0.3)] mt-4"
              >
                Lancer la session
              </button>
            </form>

            {/* Rejoindre un Panier */}
            <form onSubmit={handleJoinSession} className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 hover:border-[#00E5FF]/30 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#00E5FF]">
                  <LogIn size={18} /> Rejoindre un panier
                </div>
                <p className="text-xs text-slate-400">Saisissez le code d'invitation partagé par l'Hôte pour vous synchroniser à son panier en direct.</p>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Votre Nom :</label>
                    <input
                      type="text"
                      required
                      value={inputName}
                      onChange={(e) => setInputName(e.target.value)}
                      placeholder="Ex: Dominique"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs focus:outline-none focus:border-[#00E5FF] text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Code Session :</label>
                    <input
                      type="text"
                      required
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      placeholder="NKX-XXXXX"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs focus:outline-none focus:border-[#00E5FF] text-white font-mono uppercase"
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer hover:scale-[1.02] transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] mt-4"
              >
                Rejoindre le panier
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Rendu connecté
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12 text-white">
      
      {/* En-tête */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-xl flex flex-wrap items-center justify-between gap-4 ${
        isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30' : 'bg-white border-[#FF7A00]/30 text-slate-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <ShoppingCart size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-lg font-black uppercase tracking-wider ${!isDarkMode && 'text-slate-950'}`}>Panier Collaboratif</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 uppercase animate-pulse">
                {isSupabaseConfigured ? "En Ligne (Supabase)" : "Mode Démo Local"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Remplissez vos achats à plusieurs en temps réel pour vos projets ou votre foyer.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/60 px-4 py-2.5 rounded-2xl border border-white/10 text-xs font-mono text-[#00E5FF]">
            <Key size={14} /> Session : {sessionCode}
          </div>
          <button 
            onClick={handleLeaveSession}
            className="px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs font-black uppercase tracking-wider text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-all"
          >
            Quitter
          </button>
        </div>
      </div>

      {/* Liste des participants */}
      <div className="p-4 rounded-2xl bg-black/80 border border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-400 uppercase mr-2">Membres connectés :</span>
          {participants.map((p, idx) => (
            <span key={idx} className="px-3 py-1 rounded-full bg-white/10 font-bold text-white border border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {p.name}
              {p.role === 'host' && (
                <span className="text-[8px] font-mono text-[#FF7A00] font-black uppercase bg-[#FF7A00]/10 px-1 py-0.2 rounded border border-[#FF7A00]/30 ml-1">
                  HÔTE
                </span>
              )}
            </span>
          ))}
        </div>
        <button 
          onClick={() => {
            const inviteUrl = `${window.location.origin}/cart/join/${sessionCode}`;
            navigator.clipboard.writeText(inviteUrl);
            toast.success("🔗 Lien d'invitation avec code d'accès copié !");
          }}
          className="text-xs font-bold text-[#FF7A00] hover:underline cursor-pointer flex items-center gap-1.5"
        >
          <Share2 size={12} /> Partager le lien d'invitation
        </button>
      </div>

      {/* Jauge d'Achat Groupé Dégressif & Don FHT Multiplié */}
      <div className="w-full bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-orange-500/10 border border-cyan-500/20 px-6 py-4 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs shadow-[0_0_15px_rgba(0,229,255,0.05)] animate-pulse">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">👥</span>
          <span className="font-bold text-white">
            {participants.length >= 5 
              ? '🎉 Achat Groupé Activé (-15% Débloqué & Don FHT x2) !' 
              : `${participants.length}/5 amis — Invitez ${Math.max(1, 5 - participants.length)} ami${5 - participants.length > 1 ? 's' : ''} pour débloquer -15% et doubler le don FHT`}
          </span>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-48">
          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 to-[#FF7A00] transition-all duration-500 rounded-full"
              style={{ width: `${Math.min(100, (participants.length / 5) * 100)}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-cyan-300 font-bold">{Math.min(100, Math.round((participants.length / 5) * 100))}%</span>
        </div>
      </div>

      {/* Liste des articles */}
      <div className="space-y-4">
        {cartItems.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-black/80 border border-white/10 text-slate-400 space-y-2">
            <ShoppingCart size={36} className="mx-auto text-slate-600 animate-bounce" />
            <p className="text-xs">Aucun article dans le panier collaboratif pour le moment.</p>
            <p className="text-[10px] text-slate-500">Les ajouts s'affichent automatiquement en temps réel.</p>
          </div>
        ) : (
          cartItems.map((item) => (
            <div key={item.id} className="p-4 md:p-6 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 group">
              
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-2xl object-cover border border-white/10 shrink-0" />
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-[#00E5FF]">{item.store}</span>
                  <h4 className="text-sm font-black text-white">{item.name}</h4>
                  <p className="text-xs font-mono font-black text-[#FF7A00]">{item.price.toLocaleString()} FCFA</p>
                  <span className="inline-block px-2.5 py-0.5 rounded text-[9px] font-mono bg-white/5 border border-white/5 text-slate-400">
                    Ajouté par : <strong className="text-white">{item.addedBy}</strong>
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
          ))
        )}
      </div>

      {/* Résumé */}
      <div className="p-6 md:p-8 rounded-3xl bg-black/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-sm font-bold text-slate-400 uppercase">Total Partagé</span>
          <span className="text-2xl font-mono font-black text-[#FF7A00]">{totalAmount.toLocaleString()} FCFA</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>
              {myRole === 'host' 
                ? "Vous êtes l'Hôte. Vous seul pouvez procéder au paiement et valider la commande." 
                : "Vous êtes invité. Seul l'Hôte de la session peut valider et payer la commande."}
            </span>
          </div>
          
          <button
            onClick={myRole === 'host' ? handleCheckout : undefined}
            disabled={myRole !== 'host' || cartItems.length === 0}
            className={`w-full sm:w-auto px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              myRole === 'host' && cartItems.length > 0
                ? 'bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black cursor-pointer shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:opacity-90 hover:scale-[1.02]'
                : 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed'
            }`}
          >
            {myRole === 'host' ? (
              <>
                <CreditCard size={16} /> Procéder au Paiement Groupé →
              </>
            ) : (
              <>
                <Lock size={16} /> En attente de l'Hôte
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}