'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Fingerprint, ScanFace, Lock, KeyRound, CheckCircle2 } from 'lucide-react';

type MultiChannelSecurityTabProps = {
  isDarkMode: boolean;
};

export default function MultiChannelSecurityTab({ isDarkMode }: MultiChannelSecurityTabProps) {
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [faceIdEnabled, setFaceIdEnabled] = useState(true);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(true);

  const handleToggle = (feature: string, status: boolean, setter: (val: boolean) => void) => {
    setter(!status);
    toast.success(`Sécurité "${feature}" ${!status ? 'activée' : 'désactivée'} avec succès !`);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <ShieldCheck size={20} /> Sécurité Multi-Canal Biométrique & Gestuelle
          </h3>
          <p className="text-xs text-slate-400 mt-1">Configurez vos canaux d'authentification pour protéger vos transactions et votre profil Novakorax.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Biométrie - Empreinte */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF]">
                <Fingerprint size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Empreinte Digitale</h4>
                <p className="text-[10px] text-slate-400">Connexion rapide via capteur biométrique</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Empreinte Digitale', biometricEnabled, setBiometricEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                biometricEnabled 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {biometricEnabled ? 'Actif' : 'Inactif'}
            </button>
          </div>

          {/* Reconnaissance Faciale */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF]">
                <ScanFace size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Reconnaissance Faciale</h4>
                <p className="text-[10px] text-slate-400">Sécurité faciale avancée FaceID</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Reconnaissance Faciale', faceIdEnabled, setFaceIdEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                faceIdEnabled 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {faceIdEnabled ? 'Actif' : 'Inactif'}
            </button>
          </div>

          {/* Authentification Gestuelle */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00]">
                <Lock size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Pattern Gestuel</h4>
                <p className="text-[10px] text-slate-400">Dessin de déverrouillage secret</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Pattern Gestuel', gestureEnabled, setGestureEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                gestureEnabled 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {gestureEnabled ? 'Actif' : 'Inactif'}
            </button>
          </div>

          {/* Code PIN Sécurisé */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF]">
                <KeyRound size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold">Code PIN à 6 Chiffres</h4>
                <p className="text-[10px] text-slate-400">Sécurité de secours renforcée</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('Code PIN', pinEnabled, setPinEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                pinEnabled 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {pinEnabled ? 'Actif' : 'Inactif'}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}