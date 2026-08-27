'use client';

import React, { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight, Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useScreenWakeLock } from '@/hooks/useScreenWakeLock';
import { useRobustGeolocation, GpsCoordinates } from '@/hooks/useRobustGeolocation';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick, triggerHapticSuccess, triggerHapticWarning } from '@/utils/haptic';
import { toast } from 'sonner';

type CourierAvailabilityToggleProps = {
  courierId?: string;
  onToggleStatus?: (online: boolean) => void;
};

export default function CourierAvailabilityToggle({
  courierId,
  onToggleStatus
}: CourierAvailabilityToggleProps) {
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [realCourierId, setRealCourierId] = useState<string | null>(courierId || null);

  const { requestWakeLock, releaseWakeLock, isActive: wakeLockActive } = useScreenWakeLock();
  const { startGpsTracking, stopGpsTracking, coords: gpsCoords } = useRobustGeolocation();

  // Récupérer le profil du livreur si non fourni
  useEffect(() => {
    if (courierId) {
      setRealCourierId(courierId);
      return;
    }

    async function fetchCourier() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('couriers')
        .select('id, is_online')
        .eq('profile_id', user.id)
        .single();

      if (!error && data) {
        setRealCourierId(data.id);
        setIsOnline(!!data.is_online);
      }
    }
    fetchCourier();
  }, [courierId]);

  // Gérer le cycle de vie GPS & Wake Lock selon l'état en ligne
  useEffect(() => {
    if (isOnline) {
      requestWakeLock();
      startGpsTracking();
    } else {
      releaseWakeLock();
      stopGpsTracking();
    }

    return () => {
      releaseWakeLock();
      stopGpsTracking();
    };
  }, [isOnline]);

  // Diffusion GPS temps réel toutes les 10s via Supabase Realtime Broadcast
  useEffect(() => {
    if (!isOnline || !gpsCoords || !realCourierId) return;

    const gpsChannel = supabase.channel(`courier_gps_live_${realCourierId}`);
    
    const sendLocationUpdate = () => {
      gpsChannel.send({
        type: 'broadcast',
        event: 'location_update',
        payload: {
          courierId: realCourierId,
          latitude: gpsCoords.latitude,
          longitude: gpsCoords.longitude,
          accuracy: gpsCoords.accuracy,
          timestamp: Date.now()
        }
      });

      // Mettre aussi à jour la position courante en base
      supabase
        .from('couriers')
        .update({
          current_latitude: gpsCoords.latitude,
          current_longitude: gpsCoords.longitude,
          updated_at: new Date().toISOString()
        })
        .eq('id', realCourierId)
        .then(({ error }) => {
          if (error) console.error("Erreur de mise à jour GPS en base :", error);
        });
    };

    // Premier envoi immédiat
    sendLocationUpdate();

    const interval = setInterval(sendLocationUpdate, 10000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(gpsChannel);
    };
  }, [isOnline, gpsCoords, realCourierId]);

  const handleToggle = async () => {
    triggerHapticClick();
    if (!realCourierId) {
      toast.error("Profil coursier non identifié. Connectez-vous d'abord.");
      return;
    }

    setLoading(true);
    const newOnlineState = !isOnline;

    try {
      const { error } = await supabase
        .from('couriers')
        .update({
          is_online: newOnlineState,
          status: newOnlineState ? 'active' : 'offline',
          updated_at: new Date().toISOString()
        })
        .eq('id', realCourierId);

      if (error) throw error;

      setIsOnline(newOnlineState);
      triggerHapticSuccess();

      if (newOnlineState) {
        toast.success("Vous êtes en ligne ! GPS et réveil d'écran activés.");
      } else {
        toast.info("Vous êtes hors ligne. Service suspendu.");
      }

      if (onToggleStatus) {
        onToggleStatus(newOnlineState);
      }
    } catch (err: any) {
      console.error("Erreur lors de la bascule de disponibilité :", err);
      triggerHapticWarning();
      
      // Fallback local en cas d'absence de réseau
      setIsOnline(newOnlineState);
      toast.warning("Changement appliqué localement (Mode Hors Ligne).");
      
      if (onToggleStatus) {
        onToggleStatus(newOnlineState);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`w-full min-h-[52px] rounded-2xl border p-4 flex items-center justify-between transition-all cursor-pointer select-none ${
          isOnline
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
            : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
        }`}
      >
        <div className="flex items-center gap-3">
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
          ) : (
            <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
          )}
          <span className="text-xs font-black uppercase tracking-wider font-mono">
            {isOnline ? 'LIVREUR EN SERVICE (EN LIGNE)' : 'LIVREUR HORS-SERVICE (HORS LIGNE)'}
          </span>
        </div>
        
        {!loading && (
          <div>
            {isOnline ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
          </div>
        )}
      </button>

      {isOnline && (
        <div className="flex items-center justify-between px-2 text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            {wakeLockActive ? (
              <><ShieldCheck size={12} className="text-emerald-400" /> Écran allumé (Wake Lock actif)</>
            ) : (
              <><ShieldAlert size={12} className="text-amber-400" /> Wake Lock inactif</>
            )}
          </span>
          {gpsCoords && (
            <span>
              GPS: {gpsCoords.latitude.toFixed(4)}, {gpsCoords.longitude.toFixed(4)} (±{gpsCoords.accuracy.toFixed(1)}m)
            </span>
          )}
        </div>
      )}
    </div>
  );
}
