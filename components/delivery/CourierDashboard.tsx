'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Navigation, MapPin, Wallet, PackageOpen, ScanLine, FileSignature } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';
import QRScanner from './QRScanner';
import ProofOfDeliveryModal from './ProofOfDeliveryModal';

type RadarOrder = {
  id: string;
  shop_address: string;
  client_address: string;
  delivery_fee: number;
  status: 'ready_for_pickup' | 'in_transit' | 'delivered';
};

export default function CourierDashboard() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [radarOrders, setRadarOrders] = useState<RadarOrder[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [activeDeliveryId, setActiveDeliveryId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setCurrentUser(session.user);
          // Chargement du radar via RPC
          const { data, error } = await supabase.rpc('get_courier_radar_feed', { p_user_id: session.user.id });
          if (!error && data) {
            setRadarOrders(data);
            // Calcul fictif du solde pour l'UI
            setWalletBalance(data.filter((o:any) => o.status === 'delivered').length * 2000);
          }
        }
      } catch (err) {}
      setLoading(false);
    };
    init();

    // Démarrage GPS
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        (pos) => console.log('GPS Update', pos.coords),
        (err) => console.error('GPS Error', err),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const inTransitOrder = radarOrders.find(o => o.status === 'in_transit');
  const availableOrders = radarOrders.filter(o => o.status === 'ready_for_pickup');

  if (loading) {
    return <div className="min-h-screen-dvh flex items-center justify-center bg-[#0A101D] text-white">Chargement du Radar...</div>;
  }

  return (
    <div className="min-h-screen-dvh bg-[#0A101D] text-white pb-20">
      
      {/* En-tête / Portefeuille */}
      <div className="p-6 bg-black/40 border-b border-white/10 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
              <Navigation size={20} /> Delivery Hub
            </h1>
            <p className="text-xs text-slate-400 mt-1">Identifiant : {currentUser?.id?.slice(0,8) || 'GUEST'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-600" />
        </div>

        <div className="p-4 bg-gradient-to-r from-emerald-500/10 to-[#00E5FF]/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Wallet size={12} /> Solde Disponible
            </span>
            <p className="text-2xl font-mono font-black text-emerald-400 mt-1">{walletBalance.toLocaleString()} F</p>
          </div>
          <button className="px-4 py-2 bg-white/10 text-white font-bold text-xs uppercase rounded-xl hover:bg-white/20">
            Retrait Wave
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {inTransitOrder ? (
          // COURSE EN COURS
          <div className="space-y-4">
            <h2 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-2">
              <PackageOpen size={14} /> Course en cours
            </h2>
            
            <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-3xl shadow-[0_0_20px_rgba(245,158,11,0.15)] space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 bg-amber-500 text-slate-950 font-black text-lg rounded-bl-3xl">
                +{inTransitOrder.delivery_fee.toLocaleString()} F
              </div>
              
              <div className="space-y-3 pt-4">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Origine (Marchand)</span>
                  <p className="text-sm font-bold text-white line-through opacity-50">{inTransitOrder.shop_address}</p>
                </div>
                <div className="w-0.5 h-4 bg-amber-500/50 ml-2" />
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-bold flex items-center gap-1 text-amber-400">
                    <MapPin size={10} /> Destination (Client)
                  </span>
                  <p className="text-base font-black text-white">{inTransitOrder.client_address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <button className="py-3 bg-white/5 border border-white/10 text-white font-bold text-xs uppercase rounded-xl flex items-center justify-center gap-2">
                  <Navigation size={14} /> GPS
                </button>
                <button 
                  onClick={() => setActiveDeliveryId(inTransitOrder.id)}
                  className="py-3 bg-gradient-to-r from-emerald-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase rounded-xl flex items-center justify-center gap-2 shadow-lg"
                >
                  <FileSignature size={14} /> Livrer & Signer
                </button>
              </div>
            </div>
          </div>
        ) : (
          // RADAR DES COURSES DISPONIBLES
          <div className="space-y-4">
            <h2 className="text-xs font-black text-[#00E5FF] uppercase tracking-widest flex items-center gap-2">
              <Navigation size={14} /> Radar Actif
            </h2>
            
            {availableOrders.length === 0 ? (
              <div className="h-40 border border-white/5 rounded-3xl flex flex-col items-center justify-center text-slate-500">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-2 animate-pulse">
                  <MapPin size={20} />
                </div>
                <p className="text-xs font-mono">Recherche de courses à proximité...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableOrders.map(order => (
                  <div key={order.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Pick-up</span>
                        <p className="text-sm font-bold text-white">{order.shop_address}</p>
                      </div>
                      <span className="text-sm font-black font-mono text-emerald-400">+{order.delivery_fee} F</span>
                    </div>
                    
                    <button 
                      onClick={() => {
                        triggerHapticClick();
                        setIsScannerOpen(true);
                      }}
                      className="w-full py-3 bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] font-black text-xs uppercase rounded-xl flex items-center justify-center gap-2 hover:bg-[#00E5FF]/30 transition-colors"
                    >
                      <ScanLine size={16} /> Accepter & Scanner QR
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modales */}
      <QRScanner 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={(id) => {
          setIsScannerOpen(false);
          // Refresh data
          window.location.reload(); 
        }}
      />

      {activeDeliveryId && (
        <ProofOfDeliveryModal
          isOpen={true}
          orderId={activeDeliveryId}
          onClose={() => setActiveDeliveryId(null)}
          onSuccess={() => {
            setActiveDeliveryId(null);
            // Refresh data
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
