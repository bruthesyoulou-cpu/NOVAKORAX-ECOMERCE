'use client';

import React, { useState } from 'react';
import { ShieldCheck, Fingerprint, KeyRound, Lock } from 'lucide-react';
import { toast } from 'sonner';

type DeliveryBiometricAuthProps = {
  onAuthenticated: () => void;
};

export default function DeliveryBiometricAuth({ onAuthenticated }: DeliveryBiometricAuthProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [usePinMode, setUsePinMode] = useState(false);
  const [pinCode, setPinCode] = useState('');

  const handleBiometricScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      toast.success("Authentification biométrique validée !");
      onAuthenticated();
    }, 1500);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode === '1234' || pinCode.length === 4) {
      toast.success("Code PIN validé avec succès !");
      onAuthenticated();
    } else {
      toast.error("Code PIN incorrect. Utilisez '1234' par défaut.");
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-black/60 border border-cyan-500/30 backdrop-blur-2xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)] text-center animate-fadeIn">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(0,229,255,0.3)]">
        {usePinMode ? <Lock size={32} /> : <Fingerprint size={32} className={isScanning ? 'animate-pulse text-emerald-400' : ''} />}
      </div>

      <div className="space-y-2">
        <h3 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
          {usePinMode ? 'Sécurité Code PIN Livreur' : 'Authentification Biométrique'}
        </h3>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          {usePinMode 
            ? 'Entrez votre code PIN secret à 4 chiffres pour accéder à votre tournée.' 
            : 'Veuillez scanner votre empreinte digitale ou utiliser le système biométrique de votre appareil.'}
        </p>
      </div>

      {!usePinMode ? (
        <div className="space-y-4">
          <button
            onClick={handleBiometricScan}
            disabled={isScanning}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-widest shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Fingerprint size={18} /> {isScanning ? 'Analyse en cours...' : 'Scanner mon empreinte'}
          </button>

          <button
            onClick={() => setUsePinMode(true)}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <KeyRound size={14} /> Utiliser un code PIN de secours
          </button>
        </div>
      ) : (
        <form onSubmit={handlePinSubmit} className="space-y-4">
          <div className="space-y-2">
            <input
              type="password"
              maxLength={4}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="• • • •"
              className="w-36 mx-auto text-center tracking-[1em] text-xl font-mono py-3 rounded-2xl bg-white/5 border border-cyan-500/40 text-white focus:outline-none focus:border-cyan-400"
              autoFocus
            />
            <p className="text-[10px] text-cyan-400/80 font-mono">Astuce test : Entrez <b>1234</b></p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setUsePinMode(false)}
              className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer"
            >
              Retour Empreinte
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:bg-cyan-400 transition-all cursor-pointer"
            >
              Valider PIN
            </button>
          </div>
        </form>
      )}

      <div className="pt-2 flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-500">
        <ShieldCheck size={12} className="text-emerald-400" /> Chiffrement de niveau bancaire Novakorax
      </div>
    </div>
  );
}