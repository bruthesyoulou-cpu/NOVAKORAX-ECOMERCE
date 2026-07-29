'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Fingerprint, ScanFace, Lock, AlertTriangle, Cpu, Laptop, Smartphone, CheckCircle2, XCircle, Power } from 'lucide-react';

type AdvancedSecurityHubProps = {
  isDarkMode: boolean;
};

type TrustedDevice = {
  id: string;
  name: string;
  type: 'laptop' | 'smartphone';
  ip: string;
  lastActive: string;
  trusted: boolean;
};

export default function AdvancedSecurityHub({ isDarkMode }: AdvancedSecurityHubProps) {
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [safeAdminMode, setSafeAdminMode] = useState(true);
  const [aiBehaviorGuard, setAiBehaviorGuard] = useState(true);
  const [anomalyStatus, setAnomalyStatus] = useState<'normal' | 'alert'>('normal');

  const [devices, setDevices] = useState<TrustedDevice[]>([
    { id: '1', name: 'MacBook Pro M3 (Malonga Dev)', type: 'laptop', ip: '192.168.1.45', lastActive: 'Il y a 2 min', trusted: true },
    { id: '2', name: 'iPhone 15 Pro Max (Secure Key)', type: 'smartphone', ip: '10.0.0.12', lastActive: 'Il y a 1 heure', trusted: true },
    { id: '3', name: 'PC Inconnu (Tentative suspecte)', type: 'laptop', ip: '45.33.22.11', lastActive: 'Il y a 2 jours', trusted: false },
  ]);

  const handleToggleDevice = (id: string) => {
    setDevices(devices.map(d => d.id === id ? { ...d, trusted: !d.trusted } : d));
    toast.success("Statut de l'appareil mis à jour avec succès.");
  };

  const handleSimulateBiometric = (type: 'fingerprint' | 'face') => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: `Analyse ${type === 'fingerprint' ? 'de l\'empreinte digitale' : 'faciale'} en cours...`,
        success: '🔐 Authentification biométrique validée par l\'IA Master !',
        error: 'Échec de la reconnaissance.',
      }
    );
  };

  const handleTriggerAnomalyTest = () => {
    const nextStatus = anomalyStatus === 'normal' ? 'alert' : 'normal';
    setAnomalyStatus(nextStatus);
    if (nextStatus === 'alert') {
      toast.error("🚨 ALERTE COMPORTEMENTALE : Comportement inhabituel détecté ! Session verrouillée par précaution.");
    } else {
      toast.success("✅ Anomalie neutralisée. Retour au mode normal.");
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête Sécurité Avancée */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-[#00E5FF]/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Sécurité de Nouvelle Génération (Admin)</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 uppercase border border-emerald-500/30">
                Chiffrement Militaire 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">Authentification biométrique, surveillance comportementale par IA Master et mode Safe Admin.</p>
          </div>
        </div>

        <div className={`flex items-center gap-2 text-xs font-mono px-4 py-2.5 rounded-2xl border ${
          anomalyStatus === 'normal' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse'
        }`}>
          <Cpu size={16} /> IA Master Guard : {anomalyStatus === 'normal' ? 'Sécurisé & Stable' : 'Alerte Active'}
        </div>
      </div>

      {/* SECTION 1 : Authentification Biométrique */}
      <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <Fingerprint size={16} /> Authentification Biométrique Admin
            </h4>
            <p className="text-[11px] text-slate-400">Exige une confirmation par empreinte digitale ou reconnaissance faciale pour les actions sensibles.</p>
          </div>
          <button 
            onClick={() => { setBiometricEnabled(!biometricEnabled); toast.info(biometricEnabled ? "Biométrie désactivée." : "Biométrie activée."); }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
              biometricEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-white/10'
            }`}
          >
            {biometricEnabled ? 'Activé ✓' : 'Désactivé'}
          </button>
        </div>

        {biometricEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button 
              onClick={() => handleSimulateBiometric('fingerprint')}
              className="p-4 rounded-xl bg-black/40 border border-white/10 hover:border-emerald-500/40 transition-all flex items-center justify-center gap-3 cursor-pointer group"
            >
              <Fingerprint size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <span className="text-xs font-bold text-white block">Scanner Empreinte</span>
                <span className="text-[10px] text-slate-400 font-mono">Touch ID / Capteur Biométrique</span>
              </div>
            </button>

            <button 
              onClick={() => handleSimulateBiometric('face')}
              className="p-4 rounded-xl bg-black/40 border border-white/10 hover:border-emerald-500/40 transition-all flex items-center justify-center gap-3 cursor-pointer group"
            >
              <ScanFace size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <span className="text-xs font-bold text-white block">Reconnaissance Faciale</span>
                <span className="text-[10px] text-slate-400 font-mono">Face ID / Caméra IR</span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* SECTION 2 : Détection Comportementale IA & Mode Safe Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Détection Comportementale IA Master */}
        <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <Cpu size={16} /> Détection Comportementale IA
              </h4>
              <button 
                onClick={() => { setAiBehaviorGuard(!aiBehaviorGuard); toast.info(aiBehaviorGuard ? "Garde IA désactivé." : "Garde IA activé."); }}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                  aiBehaviorGuard ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {aiBehaviorGuard ? 'Actif' : 'Off'}
              </button>
            </div>
            <p className="text-[11px] text-slate-400">L'IA Master analyse en temps réel les frappes, la vitesse de navigation et bloque instantanément toute anomalie.</p>
          </div>

          <button 
            onClick={handleTriggerAnomalyTest}
            className={`w-full py-2.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
              anomalyStatus === 'normal' 
                ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20' 
                : 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30'
            }`}
          >
            <AlertTriangle size={14} /> {anomalyStatus === 'normal' ? 'Simuler une Anomalie' : 'Réinitialiser le Statut Normal'}
          </button>
        </div>

        {/* Mode Safe Admin */}
        <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Lock size={16} /> Mode "Safe Admin"
              </h4>
              <button 
                onClick={() => { setSafeAdminMode(!safeAdminMode); toast.info(safeAdminMode ? "Mode Safe désactivé." : "Mode Safe activé."); }}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                  safeAdminMode ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {safeAdminMode ? 'Strict' : 'Souple'}
              </button>
            </div>
            <p className="text-[11px] text-slate-400">Restreint strictement l'accès au Panel Admin aux appareils explicitement enregistrés et validés dans la whitelist.</p>
          </div>

          <div className="text-[11px] font-mono text-slate-300 bg-black/50 p-3 rounded-xl border border-white/5 flex items-center justify-between">
            <span>Appareils en Whitelist :</span>
            <strong className="text-emerald-400">{devices.filter(d => d.trusted).length} Actifs</strong>
          </div>
        </div>

      </div>

      {/* SECTION 3 : Gestion des Appareils de Confiance (Whitelist Safe Admin) */}
      <div className="space-y-4 pt-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Laptop size={16} className="text-[#00E5FF]" /> Appareils Validés (Whitelist Safe Admin)
        </h4>

        <div className="grid grid-cols-1 gap-3">
          {devices.map((device) => (
            <div key={device.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${device.trusted ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'}`}>
                  {device.type === 'laptop' ? <Laptop size={18} /> : <Smartphone size={18} />}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-white flex items-center gap-2">
                    {device.name}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-mono">IP : {device.ip} • Dernière activité : {device.lastActive}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold ${
                  device.trusted ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {device.trusted ? 'Approuvé ✓' : 'Bloqué ✕'}
                </span>

                <button 
                  onClick={() => handleToggleDevice(device.id)}
                  className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    device.trusted ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                  title={device.trusted ? "Révoquer l'accès" : "Autoriser l'appareil"}
                >
                  {device.trusted ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}