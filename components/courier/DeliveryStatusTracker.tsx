'use client';

import React, { useState } from 'react';
import { Loader2, MapPin, Package, Navigation, Home, CheckCircle, XCircle, AlertTriangle, Clock, Ruler, QrCode } from 'lucide-react';
import { useOrderDeliveryLifecycle, type DeliveryStatus } from '@/hooks/useOrderDeliveryLifecycle';
import { triggerHapticClick } from '@/utils/haptic';

type DeliveryStatusTrackerProps = {
  deliveryId: string;
  isDarkMode?: boolean;
};

// Icônes et descriptions visuelles pour chaque étape
const STEP_CONFIG: { status: DeliveryStatus; icon: React.ElementType; label: string; sublabel: string }[] = [
  { status: 'pending_pickup', icon: MapPin,       label: 'Départ boutique', sublabel: 'Le livreur est en route vers le pickup' },
  { status: 'picked_up',      icon: Package,      label: 'Colis récupéré',  sublabel: 'Le livreur a pris en charge votre commande' },
  { status: 'in_transit',     icon: Navigation,   label: 'En transit',      sublabel: 'Le livreur est en route vers vous (GPS live)' },
  { status: 'arrived',        icon: Home,         label: 'Arrivé',          sublabel: 'Le livreur est au pied de votre adresse' },
  { status: 'delivered',      icon: CheckCircle,  label: 'Livré ✅',        sublabel: 'Commande remise avec succès' },
];

const NEXT_ACTION: Partial<Record<DeliveryStatus, { label: string; next: DeliveryStatus; color: string; needsQr?: boolean }>> = {
  pending_pickup: { label: '📦 Confirmer la récupération du colis',     next: 'picked_up',   color: 'bg-amber-500 hover:bg-amber-600 text-slate-950' },
  picked_up:      { label: '🚀 Démarrer la livraison',                   next: 'in_transit',  color: 'bg-cyan-500 hover:bg-cyan-600 text-slate-950' },
  in_transit:     { label: '📍 Je suis arrivé au domicile',              next: 'arrived',     color: 'bg-blue-500 hover:bg-blue-600 text-white' },
  arrived:        { label: '✅ Confirmer la livraison (Scan QR + Sign.)', next: 'delivered',   color: 'bg-emerald-500 hover:bg-emerald-600 text-slate-950', needsQr: true },
};

export default function DeliveryStatusTracker({ deliveryId, isDarkMode = true }: DeliveryStatusTrackerProps) {
  const { delivery, isLoading, isOnline, canTransitionTo, transitionStatus, progressPercent, stepLabel, stepIndex } = useOrderDeliveryLifecycle(deliveryId);
  const [transitioning, setTransitioning] = useState(false);
  const [showQrInput, setShowQrInput]     = useState(false);
  const [qrCode, setQrCode]               = useState('');

  const handleTransition = async (next: DeliveryStatus, needsQr = false) => {
    if (needsQr && !showQrInput) {
      setShowQrInput(true);
      triggerHapticClick();
      return;
    }

    setTransitioning(true);
    const hmacHash = needsQr ? `HMAC_${qrCode}_${Date.now()}` : undefined;
    await transitionStatus(next, hmacHash);
    setTransitioning(false);
    setShowQrInput(false);
    setQrCode('');
  };

  if (isLoading) {
    return (
      <div className="p-6 rounded-3xl bg-black/40 border border-white/10 flex items-center justify-center gap-3 h-40">
        <Loader2 size={24} className="animate-spin text-cyan-400" />
        <span className="text-xs text-slate-400 font-mono">Chargement de la livraison...</span>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
        <AlertTriangle size={20} className="text-red-400" />
        <p className="text-xs text-red-300">Livraison introuvable ou accès refusé.</p>
      </div>
    );
  }

  const action = delivery.status in NEXT_ACTION ? NEXT_ACTION[delivery.status] : null;
  const isFinished = delivery.status === 'delivered' || delivery.status === 'cancelled' || delivery.status === 'failed';

  return (
    <div className="p-5 rounded-3xl bg-black/40 border border-white/10 space-y-5 backdrop-blur-xl">

      {/* En-tête commande */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">
            Livraison #{delivery.orderId}
          </h3>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
            {delivery.clientName} — {delivery.clientPhone}
          </p>
        </div>
        <div className={`text-[9px] px-2 py-1 rounded-lg font-black uppercase ${isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
          {isOnline ? '🟢 En ligne' : '🔴 Hors-ligne'}
        </div>
      </div>

      {/* Méta-données de la course */}
      {(delivery.distanceKm || delivery.estimatedDurationMin) && (
        <div className="flex gap-3 text-[10px] font-mono">
          {delivery.distanceKm && (
            <span className="flex items-center gap-1 text-slate-400">
              <Ruler size={10} /> {delivery.distanceKm.toFixed(1)} km
            </span>
          )}
          {delivery.estimatedDurationMin && (
            <span className="flex items-center gap-1 text-slate-400">
              <Clock size={10} /> ~{delivery.estimatedDurationMin} min
            </span>
          )}
          {delivery.dropoffAddress && (
            <span className="flex items-center gap-1 text-slate-400 truncate">
              <MapPin size={10} className="flex-shrink-0" />
              <span className="truncate">{delivery.dropoffAddress}</span>
            </span>
          )}
        </div>
      )}

      {/* Barre de progression */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
          <span>{stepLabel}</span>
          <span className="text-[#00E5FF] font-bold">{progressPercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Étapes du cycle */}
      <div className="relative">
        {/* Ligne de connexion */}
        <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-white/10" />

        <div className="space-y-3">
          {STEP_CONFIG.map((step, i) => {
            const isCurrent  = delivery.status === step.status;
            const isComplete = stepIndex > i || delivery.status === 'delivered';
            const isPending  = stepIndex < i && delivery.status !== 'delivered';
            const Icon = step.icon;

            return (
              <div key={step.status} className={`relative flex items-start gap-3 pl-1 transition-all ${isPending ? 'opacity-40' : ''}`}>
                {/* Icône d'étape */}
                <div className={`relative z-10 w-8 h-8 flex items-center justify-center rounded-full flex-shrink-0 border-2 transition-all ${
                  isComplete ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' :
                  isCurrent  ? 'bg-[#00E5FF] border-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.5)] animate-pulse' :
                  'bg-black/40 border-white/20'
                }`}>
                  <Icon size={14} className={isComplete || isCurrent ? 'text-slate-950' : 'text-slate-500'} />
                </div>

                {/* Texte */}
                <div className="pt-1 space-y-0.5">
                  <p className={`text-xs font-bold ${isCurrent ? 'text-white' : isComplete ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {step.label}
                  </p>
                  {(isCurrent || isComplete) && (
                    <p className="text-[9px] text-slate-500 font-mono">{step.sublabel}</p>
                  )}
                </div>

                {isCurrent && (
                  <span className="ml-auto text-[8px] bg-[#00E5FF]/20 text-[#00E5FF] px-1.5 py-0.5 rounded font-black uppercase">EN COURS</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scan QR HMAC */}
      {showQrInput && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2">
          <p className="text-[10px] text-amber-300 font-bold flex items-center gap-1.5">
            <QrCode size={12} /> Scannez ou saisissez le code QR HMAC du colis :
          </p>
          <input
            type="text"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            placeholder="NVK-HMAC-XXXX-YYYY"
            className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
          />
        </div>
      )}

      {/* Bouton d'action principale */}
      {!isFinished && action && canTransitionTo(action.next) && (
        <button
          onClick={() => handleTransition(action.next, action.needsQr)}
          disabled={transitioning || (showQrInput && !qrCode.trim())}
          className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 ${action.color}`}
        >
          {transitioning && <Loader2 size={14} className="animate-spin" />}
          {!isOnline && <span className="text-[8px] bg-black/20 px-1 rounded">HORS-LIGNE</span>}
          {action.label}
        </button>
      )}

      {/* État final */}
      {delivery.status === 'delivered' && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
          <CheckCircle size={24} className="mx-auto text-emerald-400" />
          <p className="text-xs font-black text-emerald-400 uppercase">Livraison Certifiée Blockchain</p>
          <p className="text-[9px] text-slate-400 font-mono">
            Redevance FHT : 1 000 FCFA reversée 🤝 — {delivery.deliveredAt ? new Date(delivery.deliveredAt).toLocaleString('fr-FR') : '—'}
          </p>
        </div>
      )}

      {delivery.status === 'failed' && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center space-y-1">
          <XCircle size={24} className="mx-auto text-red-400" />
          <p className="text-xs font-black text-red-400 uppercase">Échec de livraison</p>
          <p className="text-[9px] text-slate-400 font-mono">Le client sera recontacté dans les 24h.</p>
        </div>
      )}
    </div>
  );
}
