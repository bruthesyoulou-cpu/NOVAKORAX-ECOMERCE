'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { MapPin, Navigation, Radio, Play, Pause, RefreshCw, Send, Compass } from 'lucide-react';
import { toast } from 'sonner';

type DeliveryMapTrackerProps = {
  isDarkMode: boolean;
  courierId?: string;
  courierName?: string;
  orderId?: string;
};

// Coordonnées de base (Brazzaville)
const HUB_LAT = -4.2634;
const HUB_LNG = 15.2429;
const CUSTOMER_LAT = -4.2384;
const CUSTOMER_LNG = 15.2789;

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
  
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const courierMarkerRef = useRef<any>(null);
  const channelRef = useRef<any>(null);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Chargement dynamique de Leaflet via CDN
  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.head.appendChild(script);
    } else if ((window as any).L && !mapInstanceRef.current) {
      initMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isDarkMode]);

  const initMap = () => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    const L = (window as any).L;
    
    const map = L.map(mapContainerRef.current, { zoomControl: false }).setView([HUB_LAT, HUB_LNG], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      className: isDarkMode ? 'map-tiles-dark-filter' : ''
    }).addTo(map);

    const hubIcon = L.divIcon({ className: 'custom-icon', html: `<div style="background: #0A1F44; border: 2px solid #00E5FF; color: #00E5FF; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px;">H</div>` });
    L.marker([HUB_LAT, HUB_LNG], { icon: hubIcon }).addTo(map).bindPopup("Hub Novakorax");

    const clientIcon = L.divIcon({ className: 'custom-icon', html: `<div style="background: #F59E0B; border: 2px solid white; color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px;">C</div>` });
    L.marker([CUSTOMER_LAT, CUSTOMER_LNG], { icon: clientIcon }).addTo(map).bindPopup("Adresse Client");

    const latlngs = PATH_GPS.map(p => [p.lat, p.lng]);
    const polyline = L.polyline(latlngs, { color: isDarkMode ? '#00E5FF' : '#2563EB', weight: 4, dashArray: '8, 8' }).addTo(map);
    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

    const courierIconHtml = `<div style="background: #10B981; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(16,185,129,0.8);"></div>`;
    const courierIcon = L.divIcon({ className: 'courier-marker-icon', html: courierIconHtml, iconSize: [16,16], iconAnchor: [8,8] });
    
    courierMarkerRef.current = L.marker([HUB_LAT, HUB_LNG], { icon: courierIcon }).addTo(map);
    mapInstanceRef.current = map;
  };

  useEffect(() => {
    if (courierMarkerRef.current && (window as any).L) {
      courierMarkerRef.current.setLatLng([courierPos.lat, courierPos.lng]);
    }
  }, [courierPos]);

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
    const channelName = orderId ? `delivery_tracking_${orderId}` : 'novakorax-delivery-gps';
    const channel = supabase.channel(channelName, { config: { broadcast: { self: true } } });

    channel.on('broadcast', { event: 'gps_update' }, (payload) => {
      if (payload.payload && payload.payload.senderCourierId === courierId) {
        const { lat, lng, progress } = payload.payload;
        setCourierPos({ lat, lng, progress });
        
        if (mapInstanceRef.current && isSimulating) {
           mapInstanceRef.current.panTo([lat, lng], { animate: true });
        }
      }
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setChannelStatus('SUBSCRIBED');
        if (!orderId) {
           toast.success(`Connecté au signal satellite du coursier ${courierName}`);
        }
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
        setChannelStatus('DISCONNECTED');
      }
    });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [isTrackingActive, orderId, courierId, courierName]);

  const toggleSimulation = () => {
    if (isSimulating) {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
      setIsSimulating(false);
      toast.warning("Transmission GPS en pause.");
      return;
    }

    setIsSimulating(true);
    toast.success("Transmission GPS lancée sur le canal Realtime !");
    
    let currentProgress = courierPos.progress;
    
    simulationIntervalRef.current = setInterval(() => {
      currentProgress = (currentProgress + 2) % 102;
      if (currentProgress > 100) currentProgress = 0;

      const segmentIndex = Math.min(Math.floor((currentProgress / 100) * (PATH_GPS.length - 1)), PATH_GPS.length - 2);
      const segmentStart = PATH_GPS[segmentIndex];
      const segmentEnd = PATH_GPS[segmentIndex + 1];
      const segmentPercent = ((currentProgress / 100) * (PATH_GPS.length - 1)) - segmentIndex;
      
      const interpolatedLat = segmentStart.lat + (segmentEnd.lat - segmentStart.lat) * segmentPercent;
      const interpolatedLng = segmentStart.lng + (segmentEnd.lng - segmentStart.lng) * segmentPercent;

      setCourierPos({ lat: interpolatedLat, lng: interpolatedLng, progress: currentProgress });
      
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'gps_update',
          payload: { senderCourierId: courierId, lat: interpolatedLat, lng: interpolatedLng, progress: currentProgress }
        });
      }
    }, 600);
  };

  const resetLocation = () => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setIsSimulating(false);
    setCourierPos({ lat: HUB_LAT, lng: HUB_LNG, progress: 0 });
    
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo([HUB_LAT, HUB_LNG]);
    }
    
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'gps_update',
        payload: { senderCourierId: courierId, lat: HUB_LAT, lng: HUB_LNG, progress: 0 }
      });
    }
    toast.info("Position réinitialisée au Hub Novakorax.");
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-xl shadow-xl space-y-4 flex flex-col ${
      isDarkMode ? 'bg-[#0E244E]/90 border-cyan-500/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .map-tiles-dark-filter { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }
        .leaflet-container { background: ${isDarkMode ? '#0a1f44' : '#e5e7eb'}; font-family: inherit; }
      `}} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse">
            <Radio size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
              Suivi GPS Live • OpenStreetMap
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                channelStatus === 'SUBSCRIBED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {channelStatus === 'SUBSCRIBED' ? 'Supabase Realtime 🟢' : 'Attente... 🟡'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">Cartographie réelle & Tracking pour {courierName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTrackingActive(!isTrackingActive)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
              isTrackingActive ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
            }`}
          >
            {isTrackingActive ? 'Désactiver GPS' : 'Activer GPS'}
          </button>
          
          <button
            onClick={toggleSimulation}
            disabled={!isTrackingActive || channelStatus !== 'SUBSCRIBED'}
            className="px-4 py-2 rounded-xl bg-[#00E5FF]/20 hover:bg-[#00E5FF]/30 text-[#00E5FF] text-xs font-black uppercase flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)] disabled:opacity-50"
          >
            {isSimulating ? <Pause size={14} /> : <Play size={14} />}
            {isSimulating ? 'Pause' : 'Test Signal'}
          </button>
          
          <button
            onClick={resetLocation}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-transparent hover:border-white/20"
            title="Recentrer au Hub"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="relative w-full flex-grow min-h-[300px] rounded-2xl overflow-hidden border border-white/10 shadow-inner z-10">
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0" />
        
        <div className="absolute bottom-4 left-4 z-50 p-3 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 pointer-events-none">
          <div className="flex items-center gap-2 text-cyan-400 mb-1">
            <Compass size={14} />
            <span className="text-[10px] font-black uppercase tracking-wider">HUD Télémétrie</span>
          </div>
          <p className="text-xs font-mono text-white">LAT: {courierPos.lat.toFixed(6)}</p>
          <p className="text-xs font-mono text-white">LNG: {courierPos.lng.toFixed(6)}</p>
        </div>
      </div>
    </div>
  );
}