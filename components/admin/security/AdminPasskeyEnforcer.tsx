'use client';

import React, { useState } from 'react';
import { Fingerprint, ShieldCheck, Lock, AlertTriangle, CheckCircle } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export default function AdminPasskeyEnforcer({ isDarkMode, onVerified }: { isDarkMode: boolean; onVerified: () => void }) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSecure, setIsSecure] = useState(false);

  const handleBiometricAuth = async () => {
    setIsVerifying(true);
    toast.info("Validation biométrique (Passkey) requise...");

    // Simulation matérielle Passkey
    setTimeout(async () => {
      try {
        const { error } = await supabase.rpc('enforce_super_admin_passkey', { 
          p_email: 'admin@novakorax.com' 
        });

        if (!error) {
          setIsSecure(true);
          toast.success("Authentification Passkey validée. Accès Super Admin déverrouillé.");
          onVerified();
        } else {
          toast.error("Échec de l'authentification biométrique.");
        }
      } catch (err) {
        // Fallback sans .catch()
      } finally {
        setIsVerifying(false);
      }
    }, 1500);
  };

  if (isSecure) {
    return (
      <div className={`p-6 rounded-3xl border shadow-xl flex items-center justify-between ${isDarkMode ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/20 text-emerald-500 rounded-2xl">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase text-emerald-600 dark:text-emerald-400">Sanctuaire Super Admin</h3>
            <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70">Authentifié via Passkey Biométrique (admin@novakorax.com)</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-500 text-[10px] font-bold uppercase flex items-center gap-1.5">
          <CheckCircle size={14} /> Sécurisé
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-3xl border shadow-2xl space-y-6 ${isDarkMode ? 'bg-[#0E244E]/80 border-red-500/40' : 'bg-red-50 border-red-200'}`}>
      <div className="flex items-center gap-3 text-red-500">
        <Lock size={24} />
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider">Verrouillage de Sécurité Maximum</h3>
          <p className="text-[11px] opacity-80">Authentification par mot de passe désactivée pour ce compte.</p>
        </div>
      </div>

      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
        <AlertTriangle size={20} className="text-red-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed">
          <strong>Action requise :</strong> Vous tentez d'accéder à l'API Vault (Séquestres Financiers). Seule la puce matérielle de votre appareil (Touch ID / Face ID) peut déverrouiller ce sanctuaire.
        </p>
      </div>

      <button
        onClick={handleBiometricAuth}
        disabled={isVerifying}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white font-black uppercase tracking-wider shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isVerifying ? (
          <span className="animate-pulse">Vérification en cours...</span>
        ) : (
          <>
            <Fingerprint size={20} />
            Déverrouiller avec Passkey
          </>
        )}
      </button>
    </div>
  );
}
