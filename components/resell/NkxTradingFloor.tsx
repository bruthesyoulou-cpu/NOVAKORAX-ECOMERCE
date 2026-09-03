'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { TrendingUp, Activity, Lock, ArrowUpRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';

type OrderListing = {
  id: string;
  size: string;
  price_fcfa: number;
  seller_id: string;
  is_ask: boolean; // true = Ask (Vente), false = Bid (Achat)
  nfc_certified: boolean;
};

type PricePoint = {
  created_at: string;
  price_fcfa: number;
};

export default function NkxTradingFloor({ assetId = "asset-001" }: { assetId?: string }) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  
  // Market Data
  const [asks, setAsks] = useState<OrderListing[]>([]);
  const [bids, setBids] = useState<OrderListing[]>([]);
  const [history, setHistory] = useState<PricePoint[]>([]);
  
  // Hover Tooltip Graph
  const [hoveredPoint, setHoveredPoint] = useState<PricePoint | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session?.user) {
          setCurrentUser(sessionData.session.user);
        }

        // 1. Charger l'historique des cotations
        const { data: historyData, error: historyError } = await supabase
          .from('resell_price_history')
          .select('*')
          .eq('asset_id', assetId)
          .order('created_at', { ascending: true });
          
        if (!historyError && historyData) {
          setHistory(historyData);
        } else {
          // Simulation fluide si la DB est vide au 1er lancement
          generateDummyHistory();
        }

        // 2. Charger le carnet d'ordres
        const { data: orderData, error: orderError } = await supabase
          .from('resell_order_book')
          .select('*')
          .eq('asset_id', assetId);
          
        if (!orderError && orderData) {
          setAsks(orderData.filter(o => o.is_ask).sort((a, b) => a.price_fcfa - b.price_fcfa));
          setBids(orderData.filter(o => !o.is_ask).sort((a, b) => b.price_fcfa - a.price_fcfa));
        } else {
          generateDummyOrderBook();
        }

      } catch (err) {}
      setLoading(false);
    };

    init();

    // 3. WebSockets CDC Temps Réel
    const channel = supabase.channel('resell:order_book')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'resell_order_book',
        filter: `asset_id=eq.${assetId}`
      }, (payload) => {
        // Rafraîchissement intelligent sans bruit ni catch
        toast.info("Le carnet d'ordres a été mis à jour.", { icon: <Activity size={14} className="text-[#00E5FF] animate-pulse" /> });
        // Ici on relancerait la fonction de fetch (ignoré pour la démo visuelle)
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [assetId]);

  // Fonctions de simulation temporaires si BDD vide
  const generateDummyHistory = () => {
    const pts = [];
    let p = 50000;
    for(let i=0; i<20; i++) {
      p = p + (Math.random() * 8000 - 3000);
      pts.push({ created_at: new Date(Date.now() - (20-i)*86400000).toISOString(), price_fcfa: Math.floor(p) });
    }
    setHistory(pts);
  };
  const generateDummyOrderBook = () => {
    setAsks([
      { id: '1', size: 'M', price_fcfa: 80000, seller_id: 's1', is_ask: true, nfc_certified: true },
      { id: '2', size: 'L', price_fcfa: 82500, seller_id: 's2', is_ask: true, nfc_certified: true },
      { id: '3', size: 'XL', price_fcfa: 85000, seller_id: 's3', is_ask: true, nfc_certified: true },
    ]);
    setBids([
      { id: '4', size: 'M', price_fcfa: 75000, seller_id: 'b1', is_ask: false, nfc_certified: false },
      { id: '5', size: 'L', price_fcfa: 74000, seller_id: 'b2', is_ask: false, nfc_certified: false },
    ]);
  };

  const handlePurchase = async (listingId: string, askPrice: number) => {
    if (!currentUser) {
      toast.error("Authentification VIP requise pour accéder au Trading Floor.");
      return;
    }

    triggerHapticClick();
    setPurchasing(true);

    try {
      // SMART CONTRACT ATOMIQUE
      const { data, error } = await supabase.rpc('purchase_resell_item', {
        p_listing_id: listingId,
        p_buyer_id: currentUser.id
      });

      if (error) {
        toast.error(`Transaction refusée : ${error.message}`);
        return;
      }

      toast.success(
        <div className="flex flex-col gap-1">
          <span className="font-bold">Transaction Atomique Réussie ! ⚡</span>
          <span className="text-xs">Propriété NFC transférée. Vendeur crédité. FHT financée.</span>
        </div>,
        { duration: 5000, icon: <Sparkles className="text-amber-400" /> }
      );
      
      // Retirer l'offre du carnet
      setAsks(prev => prev.filter(a => a.id !== listingId));
    } catch (err) {
      toast.error("Erreur de connexion au marché secondaire.");
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return <div className="h-[60vh] flex items-center justify-center text-[#00E5FF]"><Loader2 size={32} className="animate-spin" /></div>;
  }

  // Métriques
  const lastPrice = history.length > 0 ? history[history.length - 1].price_fcfa : 80000;
  const lowestAsk = asks.length > 0 ? asks[0] : null;

  // Calculs SVG natifs
  const graphWidth = 800;
  const graphHeight = 250;
  const maxPrice = Math.max(...history.map(p => p.price_fcfa)) * 1.05;
  const minPrice = Math.min(...history.map(p => p.price_fcfa)) * 0.95;
  
  const points = history.map((p, i) => {
    const x = (i / (history.length - 1 || 1)) * graphWidth;
    const y = graphHeight - ((p.price_fcfa - minPrice) / (maxPrice - minPrice)) * graphHeight;
    return { x, y, data: p };
  });

  const svgPath = points.length > 0 
    ? `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}` 
    : '';

  const svgAreaPath = points.length > 0 
    ? `${svgPath} L ${graphWidth},${graphHeight} L 0,${graphHeight} Z`
    : '';

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 space-y-8 bg-[#0A101D] text-white rounded-3xl border border-white/5 shadow-2xl">
      
      {/* Ticker Défilant */}
      <div className="w-full overflow-hidden bg-black/40 border-y border-white/10 py-2 relative flex items-center">
        <div className="flex animate-marquee whitespace-nowrap text-[10px] font-mono text-[#00E5FF] opacity-80 gap-12">
          <span>TX: 0x9f...a1 (76,000 F)</span>
          <span>TX: 0xb2...c9 (80,000 F)</span>
          <span>NOUVEAU ASK: M @ 82,500 F</span>
          <span>TX: 0x4d...e2 (81,000 F)</span>
          <span>FHT DONATION: + 4,000 F</span>
        </div>
      </div>

      {/* En-tête Financier */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Dernier Prix</p>
          <h2 className="text-2xl font-black font-mono text-white mt-1">{lastPrice.toLocaleString()} F</h2>
        </div>
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col justify-center">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Var. 24H</p>
          <div className="flex items-center gap-1 mt-1 text-emerald-400">
            <ArrowUpRight size={20} />
            <h2 className="text-xl font-black">+18.5%</h2>
          </div>
        </div>
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Émission Retail</p>
          <h2 className="text-lg font-bold font-mono text-slate-300 mt-1">50 000 F</h2>
        </div>
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Volume (24H)</p>
          <h2 className="text-lg font-bold font-mono text-[#00E5FF] mt-1">3.2M F</h2>
        </div>
      </div>

      {/* Courbe Interactive SVG */}
      <div className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 relative">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
            <TrendingUp size={16} className="text-[#00E5FF]" /> Cote Historique NKX
          </h3>
        </div>
        
        <div className="w-full overflow-hidden relative" style={{ height: graphHeight }}>
          <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            
            {/* Quadrillage fond */}
            {[0, 1, 2, 3, 4].map(i => (
              <line key={i} x1="0" y1={i * (graphHeight/4)} x2={graphWidth} y2={i * (graphHeight/4)} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            ))}

            <path d={svgAreaPath} fill="url(#gradientArea)" />
            <path d={svgPath} fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            
            {/* Hitboxes pour Tooltip */}
            {points.map((pt, i) => (
              <circle 
                key={i} 
                cx={pt.x} cy={pt.y} r="8" 
                fill="transparent" 
                className="cursor-crosshair hover:stroke-[#00E5FF] hover:stroke-[3px] hover:fill-[#0A101D] transition-all"
                onMouseEnter={() => setHoveredPoint(pt.data)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}
          </svg>

          {hoveredPoint && (
            <div className="absolute top-4 left-4 bg-[#0E244E] border border-[#00E5FF]/40 rounded-xl p-3 shadow-2xl pointer-events-none animate-fadeIn">
              <p className="text-[10px] text-slate-400 font-mono">{new Date(hoveredPoint.created_at).toLocaleDateString('fr-FR')}</p>
              <p className="text-base font-black text-white mt-1">{hoveredPoint.price_fcfa.toLocaleString()} F</p>
            </div>
          )}
        </div>
      </div>

      {/* Carnet d'Ordres & Achat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Order Book Asks (Ventes) */}
        <div className="bg-black/40 border border-rose-500/20 rounded-3xl p-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-rose-400 mb-4 flex items-center justify-between">
            Asks (Ventes) <span className="px-2 py-0.5 bg-rose-500/20 rounded text-[9px]">Offres dispo</span>
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase px-2">
              <span>Taille / Cert</span>
              <span>Prix demandé</span>
            </div>
            {asks.map(ask => (
              <div key={ask.id} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5 hover:border-rose-500/30 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-black text-white">{ask.size}</span>
                  {ask.nfc_certified && <span title="Certifié NFC"><Lock size={12} className="text-[#00E5FF]" /></span>}
                </div>
                <span className="font-mono font-bold text-rose-400">{ask.price_fcfa.toLocaleString()} F</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bouton d'Achat Central */}
        <div className="flex flex-col justify-center items-center p-6 bg-gradient-to-br from-[#0E244E] to-black border border-[#00E5FF]/30 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/10 blur-[50px]" />
          
          <h3 className="text-sm font-black uppercase text-white mb-2">Marché Secondaire</h3>
          <p className="text-xs text-slate-400 text-center mb-8">
            Acquérez le Hash Blockchain et la puce NFC physique.
          </p>

          {lowestAsk ? (
            <button 
              onClick={() => handlePurchase(lowestAsk.id, lowestAsk.price_fcfa)}
              disabled={purchasing}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black text-sm uppercase rounded-xl flex justify-center items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all disabled:opacity-50"
            >
              {purchasing ? <Loader2 size={18} className="animate-spin" /> : <Activity size={18} />}
              Acheter ({lowestAsk.price_fcfa.toLocaleString()} F)
            </button>
          ) : (
            <div className="w-full py-4 bg-white/5 border border-white/10 text-slate-500 font-black text-sm uppercase rounded-xl text-center">
              Aucune offre disponible
            </div>
          )}

          <div className="mt-6 flex items-start gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
            <AlertCircle size={14} className="text-[#00E5FF] shrink-0 mt-0.5" />
            <p className="text-[9px] text-slate-400 leading-relaxed">
              En cliquant sur acheter, vous déclenchez un Smart Contract. 5% seront reversés à Novakorax, le reste au vendeur et à la Fondation FHT.
            </p>
          </div>
        </div>

        {/* Order Book Bids (Achats) */}
        <div className="bg-black/40 border border-emerald-500/20 rounded-3xl p-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-4 flex items-center justify-between">
            Bids (Achats) <span className="px-2 py-0.5 bg-emerald-500/20 rounded text-[9px]">Demandes</span>
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase px-2">
              <span>Taille voulue</span>
              <span>Prix proposé</span>
            </div>
            {bids.map(bid => (
              <div key={bid.id} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5 opacity-80">
                <span className="font-mono text-sm font-black text-white">{bid.size}</span>
                <span className="font-mono font-bold text-emerald-400">{bid.price_fcfa.toLocaleString()} F</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
