'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Cpu, 
  Volume2, 
  Vibrate, 
  Bell, 
  Sun, 
  Battery, 
  Wifi, 
  Bluetooth, 
  Radio, 
  RefreshCw, 
  ShieldCheck, 
  Fingerprint, 
  Share2, 
  Play, 
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { 
  playAppSound, 
  triggerHaptic, 
  sendPushAlert, 
  toggleScreenWakeLock, 
  getHardwareCapabilities, 
  HardwareCapabilities, 
  triggerNativeShare,
  syncHardwareTelemetry 
} from '@/lib/hardware/deviceBridge';
import { 
  isBiometricsAvailable, 
  registerBiometricKey, 
  authenticateWithBiometrics 
} from '@/lib/hardware/biometrics';

export default function HardwareDeviceManager() {
  const [caps, setCaps] = useState<HardwareCapabilities | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [volumeLevel, setVolumeLevel] = useState(0.4);
  const [isTestingBiometric, setIsTestingBiometric] = useState(false);

  const refreshStatus = async () => {
    const res = await getHardwareCapabilities();
    setCaps(res);
    setWakeLockActive(res.wakeLockActive);
  };

  const fetchIncidents = async () => {
    try {
      const res = await fetch('/api/sentinel/report-and-heal');
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.incidents || []);
      }
    } catch (_) {}
  };

  useEffect(() => {
    refreshStatus();
    fetchIncidents();
    syncHardwareTelemetry();
    const interval = setInterval(refreshStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSoundTest = (type: any) => {
    playAppSound(type, volumeLevel);
    triggerHaptic('light');
    toast.success(`Son "${type}" synthétisé.`);
  };

  const handleHapticTest = (pattern: any) => {
    triggerHaptic(pattern);
    toast.success(`Vibration "${pattern}" (20ms) exécutée.`);
  };

  const handlePushTest = async () => {
    const sent = await sendPushAlert(
      "🛡️ Diagnostic Matériel Novakorax", 
      "Test des notifications push et de la télémétrie matérielle réussi."
    );
    if (sent) {
      toast.success("Notification push système transmise !");
    } else {
      toast.error("Permission refusée ou non supportée par le navigateur.");
    }
  };

  const handleBiometricTest = async () => {
    setIsTestingBiometric(true);
    const available = await isBiometricsAvailable();
    if (!available) {
      toast.error("Capteur biométrique non disponible sur cet appareil.");
      setIsTestingBiometric(false);
      return;
    }

    const regResult = await registerBiometricKey('admin-tester', 'admin@novakorax.com');
    if (regResult.success) {
      toast.success("🔐 Clé biométrique WebAuthn enregistrée avec succès !");
    } else {
      toast.info(`Bascule de secours : ${regResult.error}`);
    }
    setIsTestingBiometric(false);
  };

  const handleShareTest = async () => {
    const shared = await triggerNativeShare({
      title: "Novakorax Streetwear & NFC",
      text: "Découvrez les vêtements streetwear collector avec passeport numérique NFC certifié.",
      url: window.location.origin,
    });
    if (shared) {
      toast.success("Fenêtre de partage natif ouverte !");
    } else {
      toast.info("Partage natif non supporté ou annulé.");
    }
  };

  const handleWakeLockToggle = async () => {
    const newState = !wakeLockActive;
    const ok = await toggleScreenWakeLock(newState);
    setWakeLockActive(ok);
    if (ok) {
      toast.success("💡 Maintien d'écran (Wake Lock) ACTIVÉ");
    } else {
      toast.info("🌙 Maintien d'écran DÉSACTIVÉ");
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn text-white">
      {/* En-tête de supervision */}
      <div className="p-6 rounded-3xl bg-[#0A1428] border border-[#00E5FF]/30 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(0,229,255,0.4)] shrink-0">
            <Cpu size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black uppercase tracking-wider">
                Device Bridge & Diagnostics Matériels
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live Bridge
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Contrôle physique des périphériques : Audio, Haptique, Biométrie WebAuthn, NFC, Wake Lock et Réseau.
            </p>
          </div>
        </div>

        <button
          onClick={() => { refreshStatus(); fetchIncidents(); }}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-2"
        >
          <RefreshCw size={14} /> Actualiser
        </button>
      </div>

      {/* Grille des Détections Passives & Actives */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Fingerprint size={20} className={`mx-auto ${caps?.biometricsSupported ? 'text-emerald-400' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Biométrie</p>
          <p className="text-xs font-bold">{caps?.biometricsSupported ? 'WebAuthn Prêt' : 'N/A'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Radio size={20} className={`mx-auto ${caps?.nfcSupported ? 'text-emerald-400' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Puce NFC</p>
          <p className="text-xs font-bold">{caps?.nfcSupported ? 'NTAG213 Prêt' : 'Non détecté'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Bluetooth size={20} className={`mx-auto ${caps?.bluetoothSupported ? 'text-[#00E5FF]' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Bluetooth Web</p>
          <p className="text-xs font-bold">{caps?.bluetoothSupported ? 'Actif' : 'Indisponible'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Battery size={20} className={`mx-auto ${caps?.batteryLevel && caps.batteryLevel > 20 ? 'text-emerald-400' : 'text-amber-400'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Batterie</p>
          <p className="text-xs font-bold font-mono">{caps?.batteryLevel !== null ? `${caps?.batteryLevel}%` : 'N/A'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Wifi size={20} className="mx-auto text-[#00E5FF]" />
          <p className="text-[10px] font-mono uppercase text-slate-400">Réseau</p>
          <p className="text-xs font-bold font-mono truncate">{caps?.networkType || 'Connecté'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Sun size={20} className={`mx-auto ${wakeLockActive ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Wake Lock</p>
          <p className="text-xs font-bold">{wakeLockActive ? 'Actif' : 'Veille'}</p>
        </div>
      </div>

      {/* Banc de Tests des Périphériques */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. Banc Audio Pure Synth */}
        <div className="p-5 rounded-3xl bg-[#0E1A33] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-white">
              <Volume2 size={16} className="text-[#00E5FF]" /> Synthétiseur Audio Web Audio API
            </h4>
            <span className="text-[10px] font-mono text-slate-400">Vol : {Math.round(volumeLevel * 100)}%</span>
          </div>

          <input 
            type="range" 
            min="0.05" 
            max="1" 
            step="0.05" 
            value={volumeLevel} 
            onChange={(e) => setVolumeLevel(parseFloat(e.target.value))}
            className="w-full accent-[#00E5FF] cursor-pointer"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleSoundTest('scan_success')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-emerald-400 cursor-pointer"
            >
              <Play size={12} /> Bip Scan NFC
            </button>
            <button
              onClick={() => handleSoundTest('biometric_success')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-[#00E5FF] cursor-pointer"
            >
              <Play size={12} /> Biométrie Validée
            </button>
            <button
              onClick={() => handleSoundTest('alert')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-amber-400 cursor-pointer"
            >
              <Play size={12} /> Alerte Système
            </button>
            <button
              onClick={() => handleSoundTest('click')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-slate-300 cursor-pointer"
            >
              <Play size={12} /> Clic Haptique
            </button>
          </div>
        </div>

        {/* 2. Banc Haptique, Biométrie & Partage */}
        <div className="p-5 rounded-3xl bg-[#0E1A33] border border-white/10 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-white">
            <Vibrate size={16} className="text-[#FF7A00]" /> Haptique, WebAuthn & Partage
          </h4>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleHapticTest('light')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Micro-Vibration (20ms)
            </button>
            <button
              onClick={() => handleHapticTest('success')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-emerald-400 cursor-pointer"
            >
              Vibration Succès
            </button>
            <button
              onClick={handleBiometricTest}
              disabled={isTestingBiometric}
              className="p-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Fingerprint size={14} /> Tester Biométrie
            </button>
            <button
              onClick={handleShareTest}
              className="p-2.5 rounded-xl bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 size={14} /> Tester Partage
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
            <button
              onClick={handlePushTest}
              className="p-2.5 rounded-xl bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bell size={13} /> Push Notification
            </button>
            <button
              onClick={handleWakeLockToggle}
              className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                wakeLockActive 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Sun size={13} /> {wakeLockActive ? 'Désactiver Wake Lock' : 'Activer Wake Lock'}
            </button>
          </div>
        </div>

      </div>

      {/* Journal des Incidents & Télémétrie */}
      <div className="p-6 rounded-3xl bg-[#0A1120] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-[#00E5FF]" />
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white">
              Télémétrie Matérielle & Auto-Healing IA Master
            </h4>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            {incidents.length} incident(s) journalisé(s)
          </span>
        </div>

        <div className="space-y-2.5 max-h-56 overflow-y-auto">
          {incidents.map((inc) => (
            <div 
              key={inc.id}
              className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-0.5 truncate">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                    inc.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-blue-500/20 text-blue-300'
                  }`}>
                    {inc.severity}
                  </span>
                  <span className="font-bold text-white truncate">{inc.component_name}</span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{inc.error_message}</p>
              </div>

              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400">
                {inc.auto_heal_status}
              </span>
            </div>
          ))}

          {incidents.length === 0 && (
            <div className="p-6 text-center text-slate-500 text-xs font-mono">
              🟢 Tous les composants matériels sont connectés et opèrent à 100% de résilience.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
