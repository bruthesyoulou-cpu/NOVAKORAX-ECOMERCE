'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Navigation, Store, User, Map as MapIcon, RefreshCw } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

type DeliveryMissionsMapProps = {
  selectedOrderAddress?: string;
  selectedOrderId?: string | null;
  courierLocation?: { latitude: number; longitude: number } | null;
};

// Coordonnées de base (Brazzaville)
const HUB_LAT = -4.2634;
const HUB_LNG = 15.2429;
const CLIENT_1_LAT = -4.2384;
const CLIENT_1_LNG = 15.2789;
const CLIENT_2_LAT = -4.2584;
const CLIENT_2_LNG = 15.2509;

export default function DeliveryMissionsMap({
  selectedOrderAddress,
  selectedOrderId,
  courierLocation
}: DeliveryMissionsMapProps) {
  const [loading, setLoading] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const courierMarkerRef = useRef<any>(null);

  const clientPos = selectedOrderId === 'CMD-9082' 
    ? { lat: CLIENT_1_LAT, lng: CLIENT_1_LNG } 
    : { lat: CLIENT_2_LAT, lng: CLIENT_2_LNG };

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
  }, []);

  const initMap = () => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    const L = (window as any).L;
    const map = L.map(mapContainerRef.current, { zoomControl: false }).setView([HUB_LAT, HUB_LNG], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      className: 'map-tiles-dark-filter'
    }).addTo(map);

    const hubIcon = L.divIcon({ className: 'custom-icon', html: `<div style="background: #FF7A00; border: 2px solid white; color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px;">H</div>` });
    L.marker([HUB_LAT, HUB_LNG], { icon: hubIcon }).addTo(map).bindPopup("Hub Vendeur");

    const clientIcon = L.divIcon({ className: 'custom-icon', html: `<div style="background: #00E5FF; border: 2px solid white; color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px;">C</div>` });
    L.marker([clientPos.lat, clientPos.lng], { icon: clientIcon }).addTo(map).bindPopup("Client : " + (selectedOrderAddress || 'En attente'));

    const polyline = L.polyline([[HUB_LAT, HUB_LNG], [clientPos.lat, clientPos.lng]], { color: '#00E5FF', weight: 4, dashArray: '8, 8' }).addTo(map);
    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

    const courierIcon = L.divIcon({ className: 'courier-marker', html: `<div style="background: #10B981; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(16,185,129,0.8);"></div>`, iconSize: [16,16], iconAnchor: [8,8] });
    courierMarkerRef.current = L.marker([HUB_LAT, HUB_LNG], { icon: courierIcon }).addTo(map);
    
    mapInstanceRef.current = map;
  };

  useEffect(() => {
    if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        initMap();
    }
  }, [selectedOrderId]);

  useEffect(() => {
    if (courierMarkerRef.current && (window as any).L && courierLocation) {
      courierMarkerRef.current.setLatLng([courierLocation.latitude, courierLocation.longitude]);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo([courierLocation.latitude, courierLocation.longitude], { animate: true });
      }
    }
  }, [courierLocation]);

  const handleRecenter = () => {
    triggerHapticClick();
    setLoading(true);
    if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo([HUB_LAT, HUB_LNG]);
    }
    setTimeout(() => setLoading(false), 500);
  };

  return (
    <div className="w-full rounded-3xl bg-black/40 border border-white/10 overflow-hidden flex flex-col relative min-h-[360px] backdrop-blur-xl">
      <style dangerouslySetInnerHTML={{ __html: `
        .map-tiles-dark-filter { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }
        .leaflet-container { background: #0a1f44; font-family: inherit; z-index: 10; }
      `}} />
      
      <div className="p-3 border-b border-white/10 bg-black/30 flex items-center justify-between z-20 relative shadow-md">
        <div className="flex items-center gap-2">
          <MapIcon size={16} className="text-cyan-400" />
          <span className="text-xs font-mono font-bold text-slate-300">
            Carte Interactive OpenStreetMap {selectedOrderId ? `• ${selectedOrderId}` : ''}
          </span>
        </div>
        
        <button
          onClick={handleRecenter}
          disabled={loading}
          className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-300 cursor-pointer flex items-center gap-1.5"
          title="Recentrer la carte"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span className="text-[10px] font-mono">Recentrer</span>
        </button>
      </div>

      <div className="flex-1 w-full relative bg-slate-950/60 overflow-hidden">
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
        
        <div className="absolute bottom-3 left-3 z-50 text-[10px] font-bold font-mono px-2 py-1 rounded bg-black/80 border border-white/10 text-slate-300 flex flex-col gap-1 pointer-events-none">
          <div className="flex items-center gap-1.5 text-amber-500"><Store size={10} /> Hub Vendeur</div>
          <div className="flex items-center gap-1.5 text-cyan-400"><User size={10} /> Client ({selectedOrderId || 'N/A'})</div>
          <div className="flex items-center gap-1.5 text-emerald-400"><Navigation size={10} /> Livreur En Route</div>
        </div>
      </div>
    </div>
  );
}
