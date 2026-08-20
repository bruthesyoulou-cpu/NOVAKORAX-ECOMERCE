'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Radio, Users, Eye, ShoppingBag, Heart, Send, Bot, Sparkles, Gift, Award, TrendingUp, Volume2, VolumeX, ShieldCheck } from 'lucide-react';
import { useFHTLiveImpact, LiveDonationEvent } from '@/hooks/useFHTLiveImpact';
import { RealtimeSocketPool } from '@/utils/realtimePool';
import { ReelProduct } from './ReelsViewer';

type LiveShoppingStageProps = {
  isDarkMode: boolean;
  onOpenARFitting: (product: ReelProduct) => void;
};

const LIVE_PRODUCTS: ReelProduct[] = [
  {
    id: 'item-1',
    name: 'Hoodie Oversize Cyberpunk Cyan',
    price: 95000,
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
    storeOrigin: 'Boutique Officielle NOVAKORAX',
    category: 'streetwear'
  },
  {
    id: 'item-3',
    name: 'Veste Bomber Urban Pro',
    price: 65000,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    storeOrigin: 'Boutique NOVAKORAX PRO',
    category: 'streetwear'
  },
  {
    id: 'item-2',
    name: 'Casquette Snapback Solar Pro',
    price: 18500,
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80',
    storeOrigin: 'Boutique NOVAKORAX PRO',
    category: 'accessoires'
  }
];

export default function LiveShoppingStage({ isDarkMode, onOpenARFitting }: LiveShoppingStageProps) {
  // Intégration du hook d'écoute en direct
  const { liveDonations } = useFHTLiveImpact();

  // États locaux
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [featuredProductIndex, setFeaturedProductIndex] = useState<number>(0);
  const [viewerCount, setViewerCount] = useState<number>(1240);
  
  // Dons FHT
  const [targetGoal] = useState<number>(1000000); // 1M FCFA de but
  const [baseDonationAmount, setBaseDonationAmount] = useState<number>(620000);
  const [donationHistory, setDonationHistory] = useState<LiveDonationEvent[]>([]);
  const [customDonationInput, setCustomDonationInput] = useState<string>('2000');
  const [selectedProject, setSelectedProject] = useState<string>('Dakar Cyber Campus');
  const [isSendingDonation, setIsSendingDonation] = useState<boolean>(false);

  // Chat
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; user: string; text: string; time: string }>>([
    { id: '1', user: 'Fatou N.', text: 'Le sweat cyan a l\'air incroyable ! 😍', time: '16:20' },
    { id: '2', user: 'Serigne B.', text: 'La jauge monte vite, fier de soutenir la fondation ! 💪', time: '16:21' },
    { id: '3', user: 'Oumar K.', text: 'Les tailles taillent large ou normalement ?', time: '16:21' },
  ]);
  const [chatInput, setChatInput] = useState<string>('');

  // Synchroniser le hook avec l'historique local pour l'affichage
  useEffect(() => {
    if (liveDonations.length > 0) {
      const latest = liveDonations[0];
      // Éviter les doublons
      if (!donationHistory.some(d => d.id === latest.id)) {
        setDonationHistory(prev => [latest, ...prev]);
        // Mettre à jour l'historique persistant
        const historyKey = 'novakorax_live_donations_history';
        const existing = JSON.parse(localStorage.getItem(historyKey) || '[]');
        localStorage.setItem(historyKey, JSON.stringify([latest, ...existing]));
      }
    }
  }, [liveDonations]);

  // Simuler des spectateurs fluctuants
  useEffect(() => {
    const interval = setInterval(() => {
      setViewerCount(prev => prev + Math.floor(Math.random() * 11) - 5);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Calcul du montant total de dons
  const totalDonations = baseDonationAmount + donationHistory.reduce((sum, item) => sum + item.amount, 0);
  const goalProgressPercentage = Math.min(100, Math.round((totalDonations / targetGoal) * 100));

  // Envoyer un don en direct via Broadcast WebSockets Supabase
  const handlePerformDonation = async (amount: number, project: string) => {
    if (amount <= 0) {
      toast.error("Veuillez saisir un montant valide.");
      return;
    }

    setIsSendingDonation(true);
    toast.info("🤖 IA Master FHT : Traitement sécurisé du micro-don...");

    setTimeout(() => {
      try {
        const donationId = `don-${Date.now()}`;
        const newDonationPayload = {
          id: donationId,
          name: 'Vous (Spectateur VIP)',
          amount: amount,
          project: project,
          timestamp: new Date().toISOString()
        };

        // 1. Acquérir le canal websocket et envoyer le broadcast en direct
        const channel = RealtimeSocketPool.acquireChannel('fht_donations:impact');
        channel.send({
          type: 'broadcast',
          event: 'new_donation',
          payload: newDonationPayload
        });
        RealtimeSocketPool.releaseChannel('fht_donations:impact');

        // 2. Mettre aussi à jour l'état local immédiatement
        const newEvent: LiveDonationEvent = {
          id: donationId,
          name: newDonationPayload.name,
          amount: newDonationPayload.amount,
          project: newDonationPayload.project,
          timestamp: newDonationPayload.timestamp
        };

        setDonationHistory(prev => [newEvent, ...prev]);

        // Enregistrer dans le localStorage pour le rapport admin
        const historyKey = 'novakorax_live_donations_history';
        const existing = JSON.parse(localStorage.getItem(historyKey) || '[]');
        localStorage.setItem(historyKey, JSON.stringify([newEvent, ...existing]));

        toast.success(`💖 Merci ! Votre don de ${amount.toLocaleString()} FCFA a été diffusé en direct !`);
      } catch (err) {
        console.error("Erreur de broadcast :", err);
        toast.error("Échec de la liaison websocket. Don enregistré localement.");
      } finally {
        setIsSendingDonation(false);
      }
    }, 800);
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const lower = chatInput.toLowerCase();
    if (lower.includes('arnaque') || lower.includes('merde') || lower.includes('spam')) {
      toast.error("🚨 Modération IA : Message bloqué pour non-conformité.");
      setChatInput('');
      return;
    }

    const newMsg = {
      id: Date.now().toString(),
      user: 'Vous (Abonné)',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setChatInput('');

    // Simulation de réponse de l'IA theresa
    if (lower.includes('prix') || lower.includes('combien')) {
      setTimeout(() => {
        setChatMessages(prev => [...prev, {
          id: `ai-${Date.now()}`,
          user: '🤖 IA Theresa (Modérateur)',
          text: `Le produit en vedette "${LIVE_PRODUCTS[featuredProductIndex].name}" est disponible au prix de ${LIVE_PRODUCTS[featuredProductIndex].price.toLocaleString()} FCFA avec achat direct 1-clic !`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }, 1000);
    }
  };

  const handleBuyProduct = (product: ReelProduct) => {
    const savedCart = localStorage.getItem('novakorax_user_cart');
    let cart: any[] = [];
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
      } catch (e) {
        console.error(e);
      }
    }

    const existing = cart.find(item => item.name === product.name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: `cart-live-${Date.now()}`,
        name: product.name,
        price: product.price,
        quantity: 1,
        storeOrigin: product.storeOrigin,
        category: product.category
      });
    }

    localStorage.setItem('novakorax_user_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('novakorax_cart_updated'));
    toast.success(`🛍️ Live Shopping : "${product.name}" ajouté au Panier IA !`);
  };

  const featuredProduct = LIVE_PRODUCTS[featuredProductIndex];

  return (
    <div className={`p-5 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/60 border-[#FF7A00]/20 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-rose-500/20 to-[#FF7A00]/20 text-rose-500 border border-rose-500/30 animate-pulse">
            <Radio size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Scène Live Shopping Solidaire</h3>
            <p className="text-xs text-slate-400">Diffusion interactive branchée sur les dons FHT</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 border border-rose-500/30 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
            🔴 DIRECT
          </span>
          <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono bg-white/5 border border-white/10 text-slate-300">
            <Users size={14} className="text-cyan-400" />
            {viewerCount} spectateurs
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Colonne Gauche (8/12) : Stream Vidéo & Chat */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Stream Vidéo Simulé */}
          <div className="relative rounded-3xl aspect-[16/9] bg-black border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center group">
            {/* Vidéo en boucle de présentation de mode */}
            <video
              src="https://assets.mixkit.co/videos/preview/mixkit-fashion-woman-with-silver-makeup-42617-large.mp4"
              className="w-full h-full object-cover opacity-75"
              autoPlay
              loop
              muted={isMuted}
              playsInline
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            {/* Mute/Unmute overlay */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="absolute bottom-4 left-4 p-2.5 rounded-xl bg-black/60 hover:bg-black/80 border border-white/10 text-white cursor-pointer z-10 transition-all"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Produit épinglé en incrustation à l'écran */}
            <div className="absolute bottom-4 right-4 p-3 rounded-2xl bg-black/85 backdrop-blur-md border border-[#00E5FF]/40 max-w-[260px] flex items-center gap-3 animate-slideIn">
              <img src={featuredProduct.image} alt={featuredProduct.name} className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0" />
              <div className="min-w-0">
                <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">Produit Vedette ⭐</span>
                <p className="text-[10px] text-white font-bold truncate">{featuredProduct.name}</p>
                <p className="text-[10px] text-[#FF7A00] font-mono font-bold">{featuredProduct.price.toLocaleString()} F</p>
              </div>
              <button
                onClick={() => handleBuyProduct(featuredProduct)}
                className="p-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 hover:scale-105 transition-all cursor-pointer shadow-md shrink-0"
              >
                <ShoppingBag size={14} />
              </button>
            </div>
          </div>

          {/* Section Chat en Direct */}
          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col h-[200px] justify-between">
            <div className="overflow-y-auto space-y-2 pr-1 flex-1 mb-2 max-h-[140px] text-xs">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-2">
                  <span className={`font-bold shrink-0 ${
                    msg.user.includes('🤖') ? 'text-[#00E5FF]' : 'text-slate-400'
                  }`}>
                    {msg.user} :
                  </span>
                  <p className="text-slate-300 break-all">{msg.text}</p>
                  <span className="text-[9px] text-slate-600 font-mono ml-auto">{msg.time}</span>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChatMessage} className="flex gap-2 border-t border-white/5 pt-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Envoyer un message au chat..."
                className="flex-1 px-4 py-2 text-xs rounded-xl bg-black/50 border border-white/10 text-white outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send size={12} />
              </button>
            </form>
          </div>

        </div>

        {/* Colonne Droite (4/12) : Dons FHT & Liste des produits */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* JAUGE DE DONS FHT EN TEMPS RÉEL (useFHTLiveImpact) */}
          <div className="p-4.5 rounded-2xl bg-gradient-to-b from-[#16120E] to-[#0D1A30] border border-[#FF7A00]/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Gift className="text-[#FF7A00]" size={18} />
                <span className="text-xs font-black uppercase tracking-wider text-[#FF7A00]">
                  Impact Solidaire FHT
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[8px] font-bold font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase animate-pulse">
                Actif
              </span>
            </div>

            {/* Jauge de progression */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-400">Cumulé :</span>
                <span className="text-white font-bold">{totalDonations.toLocaleString()} / {targetGoal.toLocaleString()} FCFA</span>
              </div>
              
              <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-[#FF7A00] to-rose-500 shadow-[0_0_10px_rgba(255,122,0,0.5)] transition-all duration-500" 
                  style={{ width: `${goalProgressPercentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-0.5">
                <span>Progression FHT :</span>
                <span className="text-[#00E5FF] font-bold">{goalProgressPercentage}%</span>
              </div>
            </div>

            {/* Formulaire de don rapide */}
            <div className="space-y-2 pt-1">
              <div className="flex gap-1.5">
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="px-2 py-1.5 rounded-xl border border-white/10 bg-slate-950 text-[10px] text-slate-300 outline-none flex-1"
                >
                  <option value="Dakar Cyber Campus">Dakar Cyber Campus 🖥️</option>
                  <option value="Reforestation Sahel">Reforestation Sahel 🌳</option>
                  <option value="Énergie Solaire Pro">Énergie Solaire Pro ☀️</option>
                </select>

                <input
                  type="number"
                  value={customDonationInput}
                  onChange={(e) => setCustomDonationInput(e.target.value)}
                  placeholder="Montant"
                  className="w-20 px-2 py-1.5 rounded-xl border border-white/10 bg-slate-950 text-[10px] text-white outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-1">
                {[500, 2000, 5000].map((val) => (
                  <button
                    key={val}
                    onClick={() => handlePerformDonation(val, selectedProject)}
                    className="py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[9px] font-mono font-bold text-slate-300 cursor-pointer"
                  >
                    +{val} F
                  </button>
                ))}
              </div>

              <button
                onClick={() => handlePerformDonation(parseInt(customDonationInput) || 0, selectedProject)}
                disabled={isSendingDonation}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-rose-500 text-slate-950 font-black text-[10px] uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
              >
                {isSendingDonation ? "Diffusion..." : "Faire un Don en Direct 💖"}
              </button>
            </div>

            {/* Flux de dons en direct (WebSockets) */}
            <div className="space-y-1.5 pt-2 border-t border-white/5">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Dernières contributions live :</span>
              <div className="max-h-24 overflow-y-auto space-y-1 pr-1 font-mono text-[9px]">
                {donationHistory.length === 0 ? (
                  <p className="text-slate-500 italic text-center py-2">En attente de dons en direct...</p>
                ) : (
                  donationHistory.map((item, idx) => (
                    <div key={item.id || idx} className="p-1.5 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between gap-1.5 animate-fadeIn">
                      <div className="min-w-0">
                        <span className="font-bold text-[#00E5FF] truncate block">{item.name}</span>
                        <span className="text-[8px] text-slate-500 block leading-none">{item.project}</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-[#FF7A00]/10 text-[#FF7A00] font-bold shrink-0">
                        +{item.amount.toLocaleString()} F
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Liste de produits flottante du Live */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Produits du défilé en direct :</span>
            
            <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
              {LIVE_PRODUCTS.map((prod, idx) => (
                <div 
                  key={prod.id} 
                  onClick={() => setFeaturedProductIndex(idx)}
                  className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    featuredProductIndex === idx 
                      ? 'bg-purple-950/30 border-purple-500/50 shadow-md scale-[1.01]' 
                      : 'bg-black/20 border-white/5 hover:bg-black/30'
                  }`}
                >
                  <img src={prod.image} alt={prod.name} className="w-10 h-10 rounded-xl object-cover border border-white/5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h5 className="text-[10px] font-bold text-white truncate leading-tight">{prod.name}</h5>
                    <p className="text-[10px] font-mono text-emerald-400 font-bold">{prod.price.toLocaleString()} FCFA</p>
                  </div>
                  
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenARFitting(prod);
                      }}
                      className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
                      title="Essayer en AR"
                    >
                      <Sparkles size={11} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBuyProduct(prod);
                      }}
                      className="p-1.5 rounded-lg bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 transition-all font-bold"
                    >
                      <ShoppingBag size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
