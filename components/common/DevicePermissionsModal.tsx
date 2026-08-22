'use client';

import React, { useState } from 'react';
import { 
  MapPin, 
  Bell, 
  Radio, 
  Camera, 
  ShieldCheck, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { 
  requestJITPermission, 
  PermissionType, 
  saveDevicePreferences, 
  loadDevicePreferences 
} from '@/lib/hardware/devicePreferences';
import { triggerHaptic, playAppSound } from '@/lib/hardware/deviceBridge';

interface DevicePermissionsModalProps {
  isOpen: boolean;
  type: PermissionType;
  onClose: () => void;
  onGranted: () => void;
  onFallbackManual: () => void;
}

const PERMISSION_CONFIG: Record<PermissionType, {
  title: string;
  subtitle: string;
  benefit: string;
  fallbackLabel: string;
  icon: any;
  color: string;
}> = {
  location: {
    title: "Accès à la Géolocalisation GPS",
    subtitle: "Localisation précise de votre point de livraison",
    benefit: "Permet de calculer le temps d'arrivée en temps réel de votre coursier et de tracer l'itinéraire sans approximation.",
    fallbackLabel: "Saisir mon adresse manuellement",
    icon: MapPin,
    color: "#00E5FF",
  },
  notifications: {
    title: "Alertes & Suivi en Direct",
    subtitle: "Restez informé sans garder l'application ouverte",
    benefit: "Recevez les notifications clés lors de la validation des séquestres Wave/Orange Money et de l'approche de votre colis.",
    fallbackLabel: "Utiliser uniquement les alertes in-app",
    icon: Bell,
    color: "#FF7A00",
  },
  nfc: {
    title: "Lecteur de Puce NFC NTAG213",
    subtitle: "Certification de propriété & authenticité",
    benefit: "Approchez votre smartphone de l'étiquette pour lire le passeport cryptographique gravé sur la blockchain FHT.",
    fallbackLabel: "Saisir le numéro de série de l'étiquette",
    icon: Radio,
    color: "#10B981",
  },
  camera: {
    title: "Caméra & Scanner Optique",
    subtitle: "Validation rapide de livraison et essayage AR",
    benefit: "Scannez instantanément le QR code de confirmation du client ou projetez les vêtements streetwear en 3D.",
    fallbackLabel: "Saisir le code PIN de sécurité à 4 chiffres",
    icon: Camera,
    color: "#A855F7",
  },
};

export default function DevicePermissionsModal({
  isOpen,
  type,
  onClose,
  onGranted,
  onFallbackManual,
}: DevicePermissionsModalProps) {
  const [isRequesting, setIsRequesting] = useState(false);

  if (!isOpen) return null;

  const config = PERMISSION_CONFIG[type] || PERMISSION_CONFIG.notifications;
  const Icon = config.icon;

  const handleRequestNative = async () => {
    setIsRequesting(true);
    triggerHaptic('light');
    playAppSound('click', 0.2);

    const result = await requestJITPermission(type);
    setIsRequesting(false);

    // Mise à jour des préférences locales
    const currentPrefs = loadDevicePreferences();
    if (type === 'notifications') currentPrefs.notificationPermission = result.state;
    if (type === 'location') currentPrefs.locationPermission = result.state;
    if (type === 'nfc') currentPrefs.nfcPermission = result.state;
    saveDevicePreferences(currentPrefs);

    if (result.granted) {
      triggerHaptic('success');
      playAppSound('scan_success', 0.25);
      onGranted();
      onClose();
    } else {
      triggerHaptic('warning');
      onFallbackManual();
      onClose();
    }
  };

  const handleFallback = () => {
    triggerHaptic('light');
    onFallbackManual();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md p-6 sm:p-7 rounded-3xl bg-[#08101E] border border-white/15 text-white space-y-6 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
        
        {/* Liseré haut standing */}
        <div 
          className="absolute top-0 left-0 right-0 h-1.5" 
          style={{ background: `linear-gradient(90deg, ${config.color}, #FF7A00)` }}
        />

        {/* En-tête avec icône & fermeture */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shrink-0"
              style={{ backgroundColor: `${config.color}20`, border: `1px solid ${config.color}40`, color: config.color }}
            >
              <Icon size={24} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black uppercase tracking-wider">{config.title}</h3>
              <p className="text-xs text-slate-400">{config.subtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Explication de courtoisie & transparence (Just-in-Time) */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>Pourquoi cette autorisation est-elle utile ?</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {config.benefit}
          </p>
        </div>

        {/* Boutons d'Action */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleRequestNative}
            disabled={isRequesting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 border border-white/20"
          >
            <CheckCircle2 size={16} />
            <span>{isRequesting ? "Demande en cours..." : "Autoriser l'accès en 1 clic"}</span>
          </button>

          <button
            onClick={handleFallback}
            className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider border border-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{config.fallbackLabel}</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <p className="text-[10px] text-slate-500 text-center font-mono">
          🔒 Vous restez maître de vos réglages. Modifiable à tout moment.
        </p>

      </div>
    </div>
  );
}
