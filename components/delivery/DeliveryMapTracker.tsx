'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { MapPin, Navigation, Radio, Play, Pause, RefreshCw, Send, Compass } from 'lucide-react';
import { toast } from 'sonner';
import PermissionRequestModal from '@/components/mobile/PermissionRequestModal';
import { HapticFeedback } from '@/lib/hardware/hapticFeedback';

type DeliveryMapTrackerProps = {
  isDarkMode: boolean;
  courierId?: string;
  courierName?: string;
  orderId?: string;
};

// Coordonnées de base pour le hub de Brazzaville
const HUB_LAT = -4.2634;
const HUB_LNG = 15.2429;
const CUSTOMER_LAT = -4.2384;
const CUSTOMER_LNG = 15.2789;

// Chemin de livraison prédéfini (points intermédiaires GPS)
const PATH_GPS = [
  { lat: HUB_LAT, lng: HUB_LNG },
  { lat: -4.2584, lng: 15.2509 },
  { lat: -4.2524, lng: 15.2559 },
  { lat: -4.2464, lng: 15.2659 },
  { lat: CUSTOMER_LAT, lng: CUSTOMER_LNG }
];

export default function DeliveryMapTracker({ isDarkMode, courierId = 'COUR-01', courierName = 'Bruthes M.', orderId }: DeliveryMapTrackerProps) {
  const [isTrackingActive, setIsTrackingActive] = useState(true);
  const [courierPos, setCourierPos] = useState({ lat: HUB_LAT, lng: HUB_LNG, progress: 0 });
  const [isSimulating, setIsSimulating] = useState(false);
  const [channelStatus, setChannelStatus] = useState<'DISCONNECTED' | 'SUBSCRIBED' | 'CONNECTING'>('CONNECTING');
  const channelRef = useRef<any>(null);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [activePermissionType, setActivePermissionType] = useState<'geolocation' | 'wakelock'>('geolocation');

  const handlePermissionGranted = () => {
    if (activePermissionType === 'geolocation') {
      setIsTrackingActive(true);
      toast.success("📍 GPS activé avec succès ! Transmission de la position.");
    } else {
      toast.success("💡 Wake Lock activé ! Votre écran restera allumé pendant la navigation.");
    }
  };

  // Initialisation du canal de Broadcast Supabase
  useEffect(() => {
    if (!isTrackingActive) {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      setChannelStatus('DISCONNECTED');
      return;
    }

    setChannelStatus('CONNECTING');
    
    // Rejoindre ou créer le canal de diffusion en temps réel (commande spécifique ou global)
    const channelName = orderId ? `delivery_tracking_${orderId}` : 'novakorax-delivery-gps';
    const channel = supabase.channel(channelName, {
      config: {
        broadcast: { self: true } // auto-écoute pour voir nos propres diffusions de simulation
      }
    });

    if (orderId) {
      // Écouter les mises à jour réelles du coursier de cette commande
      channel.on('broadcast', { event: 'location_update' }, (payload) => {
        if (payload.payload) {
          const { latitude, longitude } = payload.payload;
          if (latitude && longitude) {
            setCourierPos((prev) => ({
              lat: latitude,
              lng: longitude,
              progress: prev.progress
            }));
          }
        }
      });
    } else {
      // Écouter les mises à jour globales
      channel.on('broadcast', { event: 'gps_update' }, (payload) => {
        if (payload.payload) {
          const { lat, lng, progress, senderCourierId } = payload.payload;
          if (senderCourierId === courierId) {
            setCourierPos({ lat, lng, progress });
          }
        }
      });
    }

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setChannelStatus('SUBSCRIBED');
      } else {
        setChannelStatus('DISCONNECTED');
      }
    });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [isTrackingActive, courierId, orderId]);

  // Fonction pour envoyer des coordonnées via le canal de Broadcast
  const broadcastLocation = (lat: number, lng: number, progress: number) => {
    if (channelRef.current && channelStatus === 'SUBSCRIBED') {
      channelRef.current.send({
        type: 'broadcast',
        event: 'gps_update',
        payload: {
          senderCourierId: courierId,
          lat,
          lng,
          progress
        }
      });
    }
  };

  // Simuler le déplacement sur le chemin prédéfini
  const startSimulation = () => {
    if (isSimulating) {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
      return;
    }

    setIsSimulating(true);
    toast.success("Simulation GPS lancée et diffusée sur Supabase Realtime !");
    
    let currentProgress = courierPos.progress;
    
    simulationIntervalRef.current = setInterval(() => {
      currentProgress = (currentProgress + 2) % 102;
      if (currentProgress > 100) currentProgress = 0;

      // Calculer la coordonnée GPS interpolée
      const segmentIndex = Math.min(
        Math.floor((currentProgress / 100) * (PATH_GPS.length - 1)),
        PATH_GPS.length - 2
      );
      
      const segmentStart = PATH_GPS[segmentIndex];
      const segmentEnd = PATH_GPS[segmentIndex + 1];
      const segmentPercent = ((currentProgress / 100) * (PATH_GPS.length - 1)) - segmentIndex;
      
      const interpolatedLat = segmentStart.lat + (segmentEnd.lat - segmentStart.lat) * segmentPercent;
      const interpolatedLng = segmentStart.lng + (segmentEnd.lng - segmentStart.lng) * segmentPercent;

      setCourierPos({ lat: interpolatedLat, lng: interpolatedLng, progress: currentProgress });
      
      // Diffuser la position sur Supabase
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'gps_update',
          payload: {
            senderCourierId: courierId,
            lat: interpolatedLat,
            lng: interpolatedLng,
            progress: currentProgress
          }
        });
      }
    }, 400);
  };

  // Nettoyage de l'intervalle lors du démontage
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, []);

  const resetLocation = () => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setIsSimulating(false);
    setCourierPos({ lat: HUB_LAT, lng: HUB_LNG, progress: 0 });
    broadcastLocation(HUB_LAT, HUB_LNG, 0);
    toast.info("Position du livreur réinitialisée au Hub Novakorax.");
  };

  // Conversion des coordonnées GPS en coordonnées SVG (500x260)
  // HUB_LAT = -4.2634, HUB_LNG = 15.2429 (SVG: X=60, Y=200)
  // CUSTOMER_LAT = -4.2384, CUSTOMER_LNG = 15.2789 (SVG: X=440, Y=60)
  const getSvgCoords = (lat: number, lng: number) => {
    const latMin = HUB_LAT;
    const latMax = CUSTOMER_LAT;
    const lngMin = HUB_LNG;
    const lngMax = CUSTOMER_LNG;

    const x = 60 + ((lng - lngMin) / (lngMax - lngMin)) * 380;
    const y = 200 - ((lat - latMin) / (latMax - latMin)) * 140; // Y inversé en SVG
    return { x: Math.max(50, Math.min(450, x)), y: Math.max(40, Math.min(220, y)) };
  };

  const hubCoords = getSvgCoords(HUB_LAT, HUB_LNG);
  const clientCoords = getSvgCoords(CUSTOMER_LAT, CUSTOMER_LNG);
  const courierCoords = getSvgCoords(courierPos.lat, courierPos.lng);

  // Générer le chemin SVG basé sur les points du trajet
  const svgPathD = PATH_GPS.map((pt, idx) => {
    const { x, y } = getSvgCoords(pt.lat, pt.lng);
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête de la carte */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse">
            <Radio size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              Suivi GPS Live en Temps Réel
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                channelStatus === 'SUBSCRIBED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {channelStatus === 'SUBSCRIBED' ? 'Supabase Realtime Connecté 🟢' : 'En attente... 🟡'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">Canal Broadcast de géolocalisation pour {courierName}</p>
          </div>
        </div>

        {/* Contrôles de Tracking */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              HapticFeedback.trigger('selection');
              if (!isTrackingActive) {
                setActivePermissionType('geolocation');
                setIsPermissionModalOpen(true);
              } else {
                setIsTrackingActive(false);
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              isTrackingActive ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-white/10 text-slate-400 border border-white/10'
            }`}
          >
            {isTrackingActive ? 'Broadcast Actif' : 'Activer GPS'}
          </button>

          <button
            onClick={() => {
              HapticFeedback.trigger('selection');
              setActivePermissionType('wakelock');
              setIsPermissionModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-black uppercase bg-white/10 text-slate-300 hover:bg-white/20 border border-white/10 transition-all cursor-pointer"
          >
            Maintien Écran
          </button>
        </div>
      </div>

      {/* Rendu Cartographique SVG Animé Interactif */}
      <div className="relative h-64 rounded-2xl bg-black/70 border border-white/10 overflow-hidden">
        {/* Grille d'arrière-plan radar high-tech */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-transparent opacity-60"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(255,255,255,0.02)_1px,_transparent_1px)] bg-[size:20px_20px]"></div>

        <svg className="w-full h-full" viewBox="0 0 500 250" xmlns="http://www.w3.org/2000/svg">
          {/* Rues ou quartiers factices en fond */}
          <path d="M 30,50 L 470,50 M 30,120 L 470,120 M 30,190 L 470,190 M 120,30 L 120,220 M 260,30 L 260,220 M 380,30 L 380,220" 
            stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" strokeDasharray="5, 5" />
          
          {/* Tracé de l'itinéraire optimal planifié */}
          <path d={svgPathD} fill="none" stroke="rgba(0, 229, 255, 0.2)" strokeWidth="4" strokeLinecap="round" />
          <path d={svgPathD} fill="none" stroke="#00E5FF" strokeWidth="2" strokeDasharray="6, 4" strokeLinecap="round" className="animate-[dash_10s_linear_infinite]" />

          {/* Hub de départ (Novakorax Shop) */}
          <circle cx={hubCoords.x} cy={hubCoords.y} r="8" fill="rgba(147, 51, 234, 0.4)" />
          <circle cx={hubCoords.x} cy={hubCoords.y} r="4" fill="#A855F7" />
          <text x={hubCoords.x - 20} y={hubCoords.y - 12} fill="#A855F7" className="text-[9px] font-black tracking-wider uppercase font-mono">Boutique (Hub)</text>

          {/* Client final */}
          <circle cx={clientCoords.x} cy={clientCoords.y} r="8" fill="rgba(249, 115, 22, 0.4)" />
          <circle cx={clientCoords.x} cy={clientCoords.y} r="4" fill="#F97316" className="animate-ping" />
          <text x={clientCoords.x - 30} y={clientCoords.y - 12} fill="#F97316" className="text-[9px] font-black tracking-wider uppercase font-mono">Client (Dominique)</text>

          {/* Livreur en transit */}
          {isTrackingActive && (
            <g>
              {/* Cercle de détection radar */}
              <circle cx={courierCoords.x} cy={courierCoords.y} r="18" fill="rgba(16, 185, 129, 0.15)" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" className="animate-pulse" />
              {/* Flèche d'orientation ou pointeur */}
              <circle cx={courierCoords.x} cy={courierCoords.y} r="6" fill="#10B981" />
              <path d={`M ${courierCoords.x} ${courierCoords.y - 12} L ${courierCoords.x - 5} ${courierCoords.y - 6} L ${courierCoords.x + 5} ${courierCoords.y - 6} Z`} fill="#10B981" className="animate-bounce" />
            </g>
          )}
        </svg>

        {/* Détails HUD flottants */}
        <div className="absolute bottom-3 left-3 bg-black/75 border border-white/10 px-3 py-2 rounded-xl space-y-0.5">
          <p className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Position en direct</p>
          <div className="flex items-center gap-2">
            <Compass size={12} className="text-[#00E5FF] animate-spin" />
            <p className="text-[10px] font-mono font-bold text-white">
              Lat: {courierPos.lat.toFixed(6)} | Lng: {courierPos.lng.toFixed(6)}
            </p>
          </div>
        </div>

        <div className="absolute top-3 right-3 bg-black/75 border border-white/10 px-2 py-1 rounded-xl">
          <p className="text-[10px] font-mono text-cyan-400 font-bold uppercase">{courierPos.progress.toFixed(0)}% du trajet</p>
        </div>
      </div>

      {/* Outils de simulation et test rapide */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-300">Simulation de test locale :</p>
          <p className="text-[10px] text-slate-400">Permet d'envoyer des updates de position en temps réel sur la websocket.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={startSimulation}
            disabled={!isTrackingActive}
            className={`px-3 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
              isSimulating ? 'bg-amber-500 text-slate-950' : 'bg-[#00E5FF] text-slate-950 hover:scale-105'
            }`}
          >
            {isSimulating ? <Pause size={14} /> : <Play size={14} />}
            {isSimulating ? 'Pause' : 'Simuler'}
          </button>
          <button
            onClick={resetLocation}
            disabled={!isTrackingActive}
            className="p-2 rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 border border-white/10 transition-all cursor-pointer disabled:opacity-50"
            title="Réinitialiser"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>
      <PermissionRequestModal
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        permissionType={activePermissionType}
        onGranted={handlePermissionGranted}
        onDenied={(err) => toast.error(err || "Accès refusé.")}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}