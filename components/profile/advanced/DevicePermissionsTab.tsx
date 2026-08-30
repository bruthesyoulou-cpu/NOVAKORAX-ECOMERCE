'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { MapPin, Camera, Bell, Bluetooth, Share2, Shield, RefreshCw } from 'lucide-react';

interface PermissionState {
  name: string;
  label: string;
  icon: any;
  description: string;
  status: 'granted' | 'denied' | 'prompt' | 'unsupported';
  requestFn: () => Promise<boolean>;
}

export default function DevicePermissionsTab({ isDarkMode }: { isDarkMode: boolean }) {
  const [permissions, setPermissions] = useState<PermissionState[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Définition des vérifications et demandes d'autorisation pour chaque matériel/API
  const checkPermissions = async () => {
    setLoading(true);
    const updatedPermissions: PermissionState[] = [
      {
        name: 'biometrics',
        label: 'Authentification Biométrique',
        icon: Shield,
        description: 'Sécurise vos clés API, vos connexions et vos transactions financières par détection d\'empreinte ou reconnaissance faciale.',
        status: 'prompt',
        requestFn: async () => {
          try {
            const biometricsModule: any = await import('@/lib/hardware/biometrics');
            return await biometricsModule.verifyUserBiometrics();
          } catch (e) {
            return false;
          }
        }
      },
      {
        name: 'geolocation',
        label: 'Géolocalisation (GPS Légal)',
        icon: MapPin,
        description: 'Obligatoire pour la traçabilité des livraisons, le calcul automatique d\'itinéraires et la certification légale des tournées.',
        status: 'prompt',
        requestFn: async () => {
          return new Promise<boolean>((resolve) => {
            if (!navigator.geolocation) {
              resolve(false);
              return;
            }
            navigator.geolocation.getCurrentPosition(
              () => resolve(true),
              () => resolve(false),
              { timeout: 5000 }
            );
          });
        }
      },
      {
        name: 'camera',
        label: 'Caméra & Réalité Augmentée',
        icon: Camera,
        description: 'Utilisée pour l\'essayage virtuel de vêtements en direct (3D AR) et la calibration morphologique par caméra active.',
        status: 'prompt',
        requestFn: async () => {
          try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(track => track.stop()); // Libérer la caméra immédiatement
            return true;
          } catch (e) {
            return false;
          }
        }
      },
      {
        name: 'notifications',
        label: 'Notifications Push Solidaires',
        icon: Bell,
        description: 'Permet de recevoir les alertes d\'impact humanitaire en direct, les statuts de livraison et les offres flash exclusives.',
        status: 'prompt',
        requestFn: async () => {
          if (!('Notification' in window)) return false;
          const permission = await Notification.requestPermission();
          return permission === 'granted';
        }
      },
      {
        name: 'bluetooth',
        label: 'Connexion Bluetooth Périphériques',
        icon: Bluetooth,
        description: 'Utilisé pour connecter l\'appareil aux imprimantes de tickets de caisse thermiques Bluetooth et aux scanners de colis.',
        status: 'prompt',
        requestFn: async () => {
          try {
            if (!('bluetooth' in navigator)) return false;
            // Pour des raisons de sécurité de l'API web, requestDevice demande une interaction utilisateur explicite
            // Nous vérifions simplement la présence de l'API ici
            return true;
          } catch (e) {
            return false;
          }
        }
      },
      {
        name: 'share',
        label: 'Partage Système (Web Share)',
        icon: Share2,
        description: 'Permet de partager instantanément votre panier collaboratif, vos reçus d\'achat ou vos codes parrains via les applications natives de l\'appareil.',
        status: 'prompt',
        requestFn: async () => {
          return !!navigator.share;
        }
      }
    ];

    // Vérifier les états via la Permissions API si disponible
    for (const perm of updatedPermissions) {
      // Cas particuliers non pris en charge directement par navigator.permissions.query
      if (perm.name === 'biometrics') {
        if (typeof window !== 'undefined' && 'PublicKeyCredential' in window) {
          perm.status = 'prompt';
        } else {
          perm.status = 'unsupported';
        }
      } else if (perm.name === 'camera') {
        try {
          const deviceQuery = await navigator.permissions.query({ name: 'camera' as any });
          perm.status = deviceQuery.state;
        } catch (e) {
          perm.status = 'prompt';
        }
      } else if (perm.name === 'notifications') {
        if (!('Notification' in window)) {
          perm.status = 'unsupported';
        } else {
          perm.status = Notification.permission === 'default' ? 'prompt' : Notification.permission as any;
        }
      } else if (perm.name === 'bluetooth') {
        if (!('bluetooth' in navigator)) {
          perm.status = 'unsupported';
        } else {
          perm.status = 'prompt'; // Demande explicite requise au runtime
        }
      } else if (perm.name === 'share') {
        perm.status = (navigator as any).share ? 'granted' : 'unsupported';
      } else {
        // Geolocation
        try {
          const queryResult = await navigator.permissions.query({ name: perm.name as any });
          perm.status = queryResult.state;
        } catch (e) {
          perm.status = 'prompt';
        }
      }
    }

    setPermissions(updatedPermissions);
    setLoading(false);
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  const handleRequestPermission = async (perm: PermissionState) => {
    toast.info(`Demande d'autorisation pour : ${perm.label}...`);
    const success = await perm.requestFn();
    if (success) {
      toast.success(`✅ Autorisation accordée pour ${perm.label} !`);
    } else {
      toast.error(`❌ Autorisation refusée ou non supportée pour ${perm.label}.`);
    }
    checkPermissions();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h3 className="text-base font-black uppercase text-white flex items-center gap-2">
            <Shield size={18} className="text-[#00E5FF]" /> Autorisations & Permissions de l'Appareil
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Gérez les accès matériels de l'application sur cet appareil.
          </p>
        </div>
        <button
          onClick={checkPermissions}
          disabled={loading}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#00E5FF] transition-colors cursor-pointer"
          title="Actualiser les permissions"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12 text-slate-400 gap-2">
          <RefreshCw size={16} className="animate-spin" />
          <span className="text-xs font-mono">Scan des accès matériels...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {permissions.map((perm) => {
            const Icon = perm.icon;
            return (
              <div 
                key={perm.name} 
                className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between space-y-4 hover:border-[#00E5FF]/20 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20">
                        <Icon size={18} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-white">{perm.label}</h4>
                        <span className="text-[9px] font-mono text-slate-400">identifiant: {perm.name}</span>
                      </div>
                    </div>

                    {/* Badge de statut */}
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-mono font-black uppercase border ${
                      perm.status === 'granted' 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : perm.status === 'denied'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : perm.status === 'unsupported'
                        ? 'bg-slate-800 text-slate-500 border-slate-700'
                        : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    }`}>
                      {perm.status === 'granted' 
                        ? 'Accordé' 
                        : perm.status === 'denied' 
                        ? 'Refusé'
                        : perm.status === 'unsupported'
                        ? 'Incompatible'
                        : 'Demander'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{perm.description}</p>
                </div>

                <div className="border-t border-white/5 pt-3 flex justify-end">
                  {perm.status === 'granted' ? (
                    <span className="text-[10px] text-emerald-400 font-bold">Accès autorisé</span>
                  ) : perm.status === 'unsupported' ? (
                    <span className="text-[10px] text-slate-500 font-mono">Non disponible</span>
                  ) : (
                    <button
                      onClick={() => handleRequestPermission(perm)}
                      className="px-4 py-2 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-slate-950 font-black text-[10px] uppercase tracking-wider transition-colors cursor-pointer min-h-[32px] flex items-center justify-center"
                    >
                      Autoriser l'accès
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
