'use client';

import React, { useState, useEffect } from 'react';
import { Fingerprint, ShieldCheck, ShieldAlert, Loader2, Key } from 'lucide-react';
import { verifyUserBiometrics } from '@/lib/hardware/biometrics';
import { triggerHapticSuccess, triggerHapticAlert } from '@/lib/hardware/hapticFeedback';
import { toast } from 'sonner';

export default function AdvancedSecurityCard() {
  const [isBiometricsEnabled, setIsBiometricsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Vérification silencieuse de la prise en charge matérielle au montage
    if (typeof window !== 'undefined' && !window.PublicKeyCredential) {
      setIsSupported(false);
    }
  }, []);

  const handleActivateBiometrics = async () => {
    setLoading(true);
    
    try {
      // Fait appel au pont matériel (Face ID, Touch ID, Windows Hello)
      const success = await verifyUserBiometrics();
      
      if (success) {
        setIsBiometricsEnabled(true);
        triggerHapticSuccess();
        toast.success("Authentification Biométrique (Passkey) activée avec succès.", {
          icon: <ShieldCheck className="text-emerald-400" />
        });
      } else {
        triggerHapticAlert();
        toast.error("Échec ou annulation de la vérification biométrique.");
      }
    } catch (err) {
      triggerHapticAlert();
      toast.error("Erreur du capteur biométrique.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black/40 border border-white/10 rounded-3xl p-6 relative overflow-hidden group hover:border-[#00E5FF]/40 transition-colors">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/5 blur-[40px] rounded-full group-hover:bg-[#00E5FF]/10 transition-all" />
      
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-black uppercase text-white flex items-center gap-2">
            <Fingerprint className="text-[#00E5FF]" /> Sécurité Biométrique
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Protégez vos achats et l'accès à votre portefeuille de certificats NFC avec une clé Passkey (Face ID / Touch ID) chiffrée sur la puce TPM de votre appareil.
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
          isBiometricsEnabled 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
        }`}>
          {isBiometricsEnabled ? 'Actif' : 'Inactif'}
        </div>
      </div>

      {!isSupported ? (
        <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
          <ShieldAlert size={16} className="text-rose-400" />
          <span className="text-xs text-rose-400">Votre appareil ne supporte pas l'authentification FIDO2/WebAuthn.</span>
        </div>
      ) : (
        <button
          onClick={handleActivateBiometrics}
          disabled={loading || isBiometricsEnabled}
          className={`w-full md:w-auto px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
            isBiometricsEnabled 
              ? 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
              : 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 hover:bg-[#00E5FF]/30 shadow-[0_0_15px_rgba(0,229,255,0.2)]'
          }`}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Key size={16} />}
          {isBiometricsEnabled ? 'Passkey Enregistré' : 'Lier mon Empreinte / Visage'}
        </button>
      )}
    </div>
  );
}
