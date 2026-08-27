'use client';

import React, { useState, useEffect } from 'react';
import { Navigation, Store, User, Map, RefreshCw } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

type DeliveryMissionsMapProps = {
  selectedOrderAddress?: string;
  selectedOrderId?: string | null;
  courierLocation?: { latitude: number; longitude: number } | null;
};

export default function DeliveryMissionsMap({
  selectedOrderAddress,
  selectedOrderId,
  courierLocation
}: DeliveryMissionsMapProps) {
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);

  // Position fictive du vendeur et du client basée sur la commande sélectionnée
  const sellerPos = { x: 90, y: 150, label: "Boutique Officielle (Novakorax Hub)" };
  const clientPos = selectedOrderId === 'CMD-9082' 
    ? { x: 280, y: 70, label: "Client : Jean-Marc M. (Plateau)" } 
    : { x: 230, y: 210, label: "Client : Dominique K. (Liberté 6)" };

  // Position animée du livreur
  const [courierPos, setCourierPos] = useState({ x: 90, y: 150 });

  useEffect(() => {
    // Si on change de commande, remettre le coursier au départ et animer le trajet
    setCourierPos({ x: sellerPos.x, y: sellerPos.y });
    
    let frame = 0;
    const interval = setInterval(() => {
      frame += 1;
      const progress = Math.min(frame / 60, 1); // 60 frames = 6 secondes
      
      setCourierPos({
        x: sellerPos.x + (clientPos.x - sellerPos.x) * progress,
        y: sellerPos.y + (clientPos.y - sellerPos.y) * progress
      });

      if (progress >= 1) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [selectedOrderId]);

  const handleRecenter = () => {
    triggerHapticClick();
    setLoading(true);
    setTimeout(() => {
      setZoom(1);
      setLoading(false);
    }, 500);
  };

  return (
    <div className="w-full rounded-3xl bg-black/40 border border-white/10 overflow-hidden flex flex-col relative min-h-[360px] backdrop-blur-xl">
      {/* Barre d'action de la carte */}
      <div className="p-3 border-b border-white/10 bg-black/30 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Map size={16} className="text-cyan-400" />
          <span className="text-xs font-mono font-bold text-slate-300">
            Carte Interactive de Tournée {selectedOrderId ? `• ${selectedOrderId}` : ''}
          </span>
        </div>
        
        <button
          onClick={handleRecenter}
          disabled={loading}
          className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-300 cursor-pointer flex items-center gap-1.5"
          title="Recentre la carte"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span className="text-[10px] font-mono">Recentrer</span>
        </button>
      </div>

      {/* Rendu de la carte vectorielle haute définition (Simulateur GPS) */}
      <div className="flex-1 w-full relative flex items-center justify-center p-4 bg-slate-950/60 overflow-hidden select-none">
        
        {/* Grille cartographique style Cyberpunk */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Éléments SVG de tracé du trajet */}
        <svg 
          width="100%" 
          height="100%" 
          viewBox="0 0 360 280" 
          className="absolute inset-0 transition-transform duration-300"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* Lignes de routes principales */}
          <path d="M40,150 L200,150 L280,70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          <path d="M90,100 L90,200 L230,210" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />

          {/* Tracé actif Vendeur -> Client */}
          <line 
            x1={sellerPos.x} 
            y1={sellerPos.y} 
            x2={clientPos.x} 
            y2={clientPos.y} 
            stroke="var(--accent-primary, #00E5FF)" 
            strokeWidth="2.5" 
            strokeDasharray="6,4"
            className="animate-[dash_10s_linear_infinite]"
          />

          {/* Marqueur 1 : Vendeur (Shop Hub) */}
          <g transform={`translate(${sellerPos.x}, ${sellerPos.y})`} className="cursor-pointer">
            <circle r="14" fill="rgba(255, 122, 0, 0.15)" stroke="rgba(255, 122, 0, 0.3)" strokeWidth="1" />
            <circle r="6" fill="#FF7A00" />
          </g>

          {/* Marqueur 2 : Client (Destination) */}
          <g transform={`translate(${clientPos.x}, ${clientPos.y})`} className="cursor-pointer">
            <circle r="16" fill="rgba(0, 229, 255, 0.15)" stroke="rgba(0, 229, 255, 0.4)" strokeWidth="1" className="animate-ping" />
            <circle r="8" fill="#00E5FF" />
          </g>

          {/* Position active du livreur */}
          <g transform={`translate(${courierPos.x}, ${courierPos.y})`}>
            <circle r="10" fill="rgba(16, 185, 129, 0.3)" className="animate-pulse" />
            <polygon points="0,-7 6,5 -6,5" fill="#10B981" />
          </g>
        </svg>

        {/* Labels flottants */}
        <div 
          className="absolute text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-black/80 border border-[#FF7A00]/30 text-[#FF7A00] flex items-center gap-1 transition-all"
          style={{ 
            left: `${(sellerPos.x / 360) * 100}%`, 
            top: `${(sellerPos.y / 280) * 100 + 5}%`,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <Store size={10} /> Hub Vendeur
        </div>

        <div 
          className="absolute text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-black/80 border border-cyan-500/30 text-cyan-400 flex items-center gap-1 transition-all"
          style={{ 
            left: `${(clientPos.x / 360) * 100}%`, 
            top: `${(clientPos.y / 280) * 100 + 5}%`,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <User size={10} /> Destinataire
        </div>

        {/* Boussole / Zoom Controls */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-10">
          <button 
            onClick={() => { triggerHapticClick(); setZoom(z => Math.min(z + 0.25, 2)); }}
            className="w-8 h-8 rounded-lg bg-[#0A1F44]/90 border border-white/10 hover:border-cyan-400 text-white font-black text-sm flex items-center justify-center cursor-pointer shadow-lg"
          >
            +
          </button>
          <button 
            onClick={() => { triggerHapticClick(); setZoom(z => Math.max(z - 0.25, 0.75)); }}
            className="w-8 h-8 rounded-lg bg-[#0A1F44]/90 border border-white/10 hover:border-cyan-400 text-white font-black text-sm flex items-center justify-center cursor-pointer shadow-lg"
          >
            -
          </button>
        </div>

        {/* Statut de livraison overlay */}
        <div className="absolute top-3 left-3 bg-[#0A1F44]/90 border border-cyan-500/30 px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] font-mono text-cyan-300 backdrop-blur shadow-md">
          <Navigation size={12} className="animate-bounce" />
          <span>Calcul d'itinéraire optimisé IA KATH en cours...</span>
        </div>
      </div>
    </div>
  );
}
