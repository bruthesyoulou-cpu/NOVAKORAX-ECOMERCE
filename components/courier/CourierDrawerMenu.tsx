'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  X, Truck, Star, MapPin, History, Wallet, Bot, Wifi, Wifi as WifiOff,
  ChevronRight, CircleDot, Moon, Sun, Signal, Power, RefreshCw, LogOut
} from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import { useNetworkStatus, type NetworkQuality } from '@/hooks/useNetworkStatus';
import { getOfflineActions, syncOfflineActions } from '@/lib/offlineSync';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick, triggerHapticSuccess } from '@/utils/haptic';

type CourierDrawerMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  courierName: string;
  courierPhone: string;
  vehicleType: string;
  rating: number;
  isDarkMode: boolean;
  onTabSelect: (tab: 'route' | 'history' | 'wallet' | 'ai') => void;
  activeTab: string;
};

const NetworkBar = ({ quality }: { quality: NetworkQuality }) => {
  const config: Record<NetworkQuality, { label: string; color: string; bars: number; bg: string }> = {
    excellent: { label: '5G / WiFi HD', color: 'text-emerald-400', bars: 4, bg: 'bg-emerald-400' },
    good:      { label: '4G+',          color: 'text-cyan-400',    bars: 3, bg: 'bg-cyan-400'    },
    fair:      { label: '3G',           color: 'text-amber-400',   bars: 2, bg: 'bg-amber-400'   },
    poor:      { label: '2G / Edge',    color: 'text-orange-400',  bars: 1, bg: 'bg-orange-400'  },
    offline:   { label: 'Hors-ligne',   color: 'text-red-400',     bars: 0, bg: 'bg-red-400'     },
  };

  const { label, color, bars, bg } = config[quality];

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map((bar) => (
          <div
            key={bar}
            className={`w-1.5 rounded-sm transition-all duration-500 ${bar <= bars ? bg : 'bg-white/15'}`}
            style={{ height: `${bar * 4 + 4}px` }}
          />
        ))}
      </div>
      <span className={`text-[10px] font-mono font-bold ${color}`}>{label}</span>
    </div>
  );
};

export default function CourierDrawerMenu({
  isOpen, onClose, courierName, courierPhone, vehicleType, rating,
  isDarkMode, onTabSelect, activeTab
}: CourierDrawerMenuProps) {
  const { handleSignOut } = useAuthSignOut();
  const { isOnline, quality, downlink, rtt } = useNetworkStatus();
  const [isAvailable, setIsAvailable] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  // Charger le nombre d'actions hors-ligne en attente
  useEffect(() => {
    getOfflineActions().then(actions => setPendingCount(actions.length));
  }, [isOnline]);

  const toggleAvailability = async () => {
    const newStatus = !isAvailable;
    setIsAvailable(newStatus);
    triggerHapticClick();
    toast.success(newStatus ? '🟢 Vous êtes en service !' : '🔴 Mis en pause, vous ne recevrez plus de commandes.');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await supabase
          .from('couriers')
          .update({ status: newStatus ? 'active' : 'offline' })
          .eq('profile_id', session.user.id);
      }
    } catch {
      // Silently fail — hors-ligne géré par offlineSync
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    const count = await syncOfflineActions((msg) => toast.loading(msg));
    toast.dismiss();
    if (count > 0) {
      triggerHapticSuccess();
      toast.success(`✅ ${count} action(s) synchronisée(s) avec Supabase !`);
      setPendingCount(0);
    } else {
      toast.info('Aucune action en attente à synchroniser.');
    }
    setSyncing(false);
  };

  const vehicleEmoji: Record<string, string> = {
    scooter: '🛵', voiture: '🚗', velo: '🚲', autre: '🚐'
  };

  const tabs = [
    { id: 'route',   label: 'Tournée en cours',   emoji: '🗺️' },
    { id: 'history', label: 'Historique courses',  emoji: '📋' },
    { id: 'wallet',  label: 'Portefeuille & FHT',  emoji: '💰' },
    { id: 'ai',      label: 'IA Logistique',        emoji: '🤖' },
  ];

  return (
    <>
      {/* Overlay sombre */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
        />
      )}

      {/* Panneau latéral */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 flex flex-col bg-[#040F27] border-r border-white/10 shadow-2xl transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>

        {/* En-tête livreur */}
        <div className="relative p-5 bg-gradient-to-br from-[#0A1F44] to-[#040F27] border-b border-white/10">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={16} />
          </button>

          <div className="flex items-center gap-3 mb-3">
            {/* Avatar KYC certifié */}
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-700 flex items-center justify-center text-2xl font-black text-white shadow-lg">
                {courierName.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-1 -right-1 text-[9px] bg-emerald-500 text-white px-1 py-0.5 rounded font-black">KYC</span>
            </div>

            <div>
              <h3 className="font-black text-white text-sm">{courierName}</h3>
              <p className="text-[10px] text-slate-400 font-mono">{courierPhone}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[10px]">{vehicleEmoji[vehicleType] || '🚗'}</span>
                <span className="text-[10px] text-slate-400 capitalize font-mono">{vehicleType}</span>
                <Star size={9} className="text-amber-400 fill-amber-400" />
                <span className="text-[10px] font-bold text-amber-300">{rating.toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Jauge réseau */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">Signal Réseau</span>
              {pendingCount > 0 && (
                <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-bold">
                  {pendingCount} action(s) hors-ligne
                </span>
              )}
            </div>
            <NetworkBar quality={quality} />
            {downlink && (
              <p className="text-[8px] text-slate-500 font-mono">
                ↓ {downlink.toFixed(1)} Mbps {rtt ? `• RTT ${rtt}ms` : ''}
              </p>
            )}
          </div>

          {/* Bouton de synchronisation manuelle */}
          {pendingCount > 0 && isOnline && (
            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="mt-2 w-full py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-cyan-500/30 cursor-pointer transition-all"
            >
              <RefreshCw size={11} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Synchronisation...' : `Synchro (${pendingCount})`}
            </button>
          )}
        </div>

        {/* Toggle Disponibilité */}
        <div className="px-4 py-3 border-b border-white/10">
          <button
            onClick={toggleAvailability}
            className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
              isAvailable
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
            }`}
          >
            <Power size={14} />
            {isAvailable ? '🟢 En service — Prêt' : '🔴 En pause — Ne pas déranger'}
          </button>
        </div>

        {/* Navigation par onglets */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { onTabSelect(tab.id as any); onClose(); }}
              className={`w-full px-4 py-3 rounded-xl flex items-center justify-between text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#00E5FF]/20 to-[#FF7A00]/20 text-white border border-[#00E5FF]/30'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <span>{tab.emoji}</span>
                {tab.label}
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </nav>

        {/* Pied de page */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <button
            onClick={() => { onClose(); handleSignOut(); }}
            className="w-full py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut size={14} /> Déconnexion
          </button>
          <div>
            <p className="text-[9px] text-slate-600 font-mono text-center">
              Novakorax Delivery v2.0 • Certifié KYC Smile ID
            </p>
            <p className="text-[8px] text-slate-700 font-mono text-center">
              2% de chaque livraison reversé à la FHT 🤝
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
