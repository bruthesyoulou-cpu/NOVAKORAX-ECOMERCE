'use client';

import React, { useState } from 'react';
import { ShieldAlert, Navigation, Camera, Nfc, Mic, Lock, X } from 'lucide-react';
import { PermissionsManager, PermissionType } from '@/lib/hardware/permissionsManager';
import { HapticFeedback } from '@/lib/hardware/hapticFeedback';

type PermissionRequestModalProps = {
  isOpen: boolean;
  onClose: () => void;
  permissionType: PermissionType;
  onGranted: (data?: any) => void;
  onDenied: (error?: string) => void;
  isDarkMode?: boolean;
};

export default function PermissionRequestModal({
  isOpen,
  onClose,
  permissionType,
  onGranted,
  onDenied,
  isDarkMode = true
}: PermissionRequestModalProps) {
  const [requesting, setRequesting] = useState(false);

  if (!isOpen) return null;

  const getContent = () => {
    switch (permissionType) {
      case 'geolocation':
        return {
          title: 'Accès GPS & Localisation',
          icon: <Navigation size={32} className="text-[#00F0FF] animate-pulse" />,
          desc: 'Nous avons besoin de votre position GPS pour estimer les frais de livraison, vous proposer des coursiers de proximité ou valider la prise en charge terrain de vos commandes.',
          actionLabel: 'Autoriser la Localisation',
          colorClass: 'from-[#00F0FF]/20 to-blue-500/10 border-[#00F0FF]/30'
        };
      case 'camera':
        return {
          title: 'Accès Appareil Photo',
          icon: <Camera size={32} className="text-[#D4AF37] animate-bounce" />,
          desc: 'Nécessaire pour scanner instantanément les QR Codes d\'authentification, enregistrer des vidéos de drops, ou utiliser le showroom interactif de réalité augmentée (Cabines AR).',
          actionLabel: 'Activer l\'Appareil Photo',
          colorClass: 'from-[#D4AF37]/20 to-orange-500/10 border-[#D4AF37]/30'
        };
      case 'nfc':
        return {
          title: 'Lecteur de Puce NFC',
          icon: <Nfc size={32} className="text-[#9D00FF] animate-pulse" />,
          desc: 'Plaquez votre vêtement ou produit Novakorax au dos de votre smartphone. Le lecteur NFC permet d\'authentifier le produit et de transférer son certificat de propriété.',
          actionLabel: 'Activer le Scanner NFC',
          colorClass: 'from-[#9D00FF]/20 to-pink-500/10 border-[#9D00FF]/30'
        };
      case 'microphone':
        return {
          title: 'Accès Microphone',
          icon: <Mic size={32} className="text-[#10B981] animate-pulse" />,
          desc: 'Nécessaire pour interagir par commande vocale avec l\'IA Master de Novakorax ou participer aux sessions de Live Shopping interactives.',
          actionLabel: 'Autoriser le Micro',
          colorClass: 'from-[#10B981]/20 to-emerald-500/10 border-[#10B981]/30'
        };
      case 'wakelock':
        return {
          title: 'Maintien de l\'Écran Éveillé',
          icon: <Lock size={32} className="text-[#EF4444]" />,
          desc: 'Le Wake Lock permet de garder l\'écran de votre smartphone allumé sans mise en veille automatique, idéal pendant la navigation GPS ou la lecture de notices d\'entretien.',
          actionLabel: 'Garder l\'Écran Éveillé',
          colorClass: 'from-[#EF4444]/20 to-red-500/10 border-[#EF4444]/30'
        };
    }
  };

  const content = getContent();

  const handleRequest = async () => {
    setRequesting(true);
    HapticFeedback.trigger('selection');

    try {
      let result;
      switch (permissionType) {
        case 'geolocation':
          result = await PermissionsManager.requestGPS();
          break;
        case 'camera':
          result = await PermissionsManager.requestCamera();
          break;
        case 'microphone':
          result = await PermissionsManager.requestMicrophone();
          break;
        case 'nfc':
          result = await PermissionsManager.requestNFC();
          break;
        case 'wakelock':
          result = await PermissionsManager.requestWakeLock(true);
          break;
      }

      if (result && result.state === 'granted') {
        HapticFeedback.trigger('success');
        onGranted(result);
        onClose();
      } else {
        HapticFeedback.trigger('error');
        onDenied(result ? result.error : 'Permission refusée.');
        onClose();
      }
    } catch (e: any) {
      HapticFeedback.trigger('error');
      onDenied(e.message || 'Erreur lors de la demande de permission.');
      onClose();
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-md p-6 rounded-3xl border backdrop-blur-xl space-y-6 relative ${
        isDarkMode ? 'bg-[#0A0A0A]/95 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Bouton Fermer */}
        <button
          onClick={() => {
            HapticFeedback.trigger('selection');
            onClose();
          }}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* En-tête avec Icône */}
        <div className={`p-6 rounded-2xl bg-gradient-to-br border flex flex-col items-center text-center gap-4 ${content.colorClass}`}>
          <div className="p-4 rounded-full bg-black/40 border border-white/10">
            {content.icon}
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider font-mono">{content.title}</h3>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 px-2 py-0.5 rounded bg-black/20 border border-white/5 mt-2 inline-block">
              🔒 Sécurité Novakorax JIT
            </span>
          </div>
        </div>

        {/* Description Pédagogique */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Pourquoi cette permission ?</h4>
          <p className="text-xs text-slate-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
            {content.desc}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              HapticFeedback.trigger('selection');
              onClose();
            }}
            className="flex-1 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white font-bold text-xs uppercase cursor-pointer"
          >
            Plus tard
          </button>
          <button
            onClick={handleRequest}
            disabled={requesting}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg hover:opacity-90 transition-all disabled:opacity-50"
          >
            {requesting ? 'Autorisation...' : content.actionLabel}
          </button>
        </div>

      </div>
    </div>
  );
}
