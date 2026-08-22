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
  AlertTriangle,
  Play,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { 
  playAppSound, 
  triggerHaptic, 
  sendPushAlert, 
  toggleScreenWakeLock, 
  getHardwareStatus, 
  HardwareStatus, 
  syncHardwareTelemetry 
} from '@/lib/hardware/deviceBridge';

export default function HardwareDeviceManager() {
  const [status, setStatus] = useState<HardwareStatus | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [isLoadingIncidents, setIsLoadingIncidents] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0.4);

  const refreshStatus = async () => {
    const res = await getHardwareStatus();
    setStatus(res);
    setWakeLockActive(res.wakeLockActive);
  };

  const fetchIncidents = async () => {
    setIsLoadingIncidents(true);
    try {
      const res = await fetch('/api/sentinel/report-and-heal');
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.incidents || []);
      }
    } catch (_) {}
    setIsLoadingIncidents(false);
  };

  useEffect(() => {
    refreshStatus();
    fetchIncidents();
    syncHardwareTelemetry();
    const interval = setInterval(refreshStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSoundTest = (type: 'scan_success' | 'payment_success' | 'alert' | 'click') => {
    playAppSound(type, volumeLevel);
    triggerHaptic('light');
    toast.success(`Son "${type}" synthétisé avec succès.`);
  };

  const handleHapticTest = (pattern: 'light' | 'success' | 'warning' | 'error') => {
    triggerHaptic(pattern);
    toast.success(`Vibration haptique "${pattern}" déclenchée.`);
  };

  const handlePushTest = async () => {
    const sent = await sendPushAlert(
      "🛡️ Sentinelle Novakorax", 
      "Test de notification push et télémétrie matérielle opérationnel."
    );
    if (sent) {
      toast.success("Notification système transmise.");
    } else {
      toast.error("Permission refusée ou non supportée par le navigateur.");
    }
  };

  const handleWakeLockToggle = async () => {
    const newState = !wakeLockActive;
    const ok = await toggleScreenWakeLock(newState);
    setWakeLockActive(ok);
    if (ok) {
      toast.success("Maintien d'écran (Wake Lock) ACTIVÉ.");
    } else {
      toast.info("Maintien d'écran DÉSACTIVÉ.");
    }
  };

  return (
    <div className="w-full space-y-6 animate-fadeIn text-white">
      {/* En-tête Moniteur Matériel & Sentinelle */}
      <div className="p-6 rounded-3xl bg-[#0A1428] border border-[#00E5FF]/30 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 font-black shadow-[0_0_20px_rgba(0,229,255,0.4)] shrink-0">
            <Cpu size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black uppercase tracking-wider">
                Device Bridge & Télémétrie Matérielle
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live Bridge
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Supervision des périphériques physiques (Audio, Haptique, Écran, Bluetooth, NFC, Batterie).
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

      {/* Grille des Statuts Matériels */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* NFC */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Radio size={20} className={`mx-auto ${status?.nfcSupported ? 'text-emerald-400' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Puce NFC</p>
          <p className="text-xs font-bold">{status?.nfcSupported ? 'Supporté' : 'Non détecté'}</p>
        </div>

        {/* Bluetooth */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Bluetooth size={20} className={`mx-auto ${status?.bluetoothSupported ? 'text-[#00E5FF]' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Bluetooth Web</p>
          <p className="text-xs font-bold">{status?.bluetoothSupported ? 'Actif / Prêt' : 'Indisponible'}</p>
        </div>

        {/* Batterie */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Battery size={20} className={`mx-auto ${status?.batteryLevel && status.batteryLevel > 20 ? 'text-emerald-400' : 'text-amber-400'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Batterie</p>
          <p className="text-xs font-bold font-mono">{status?.batteryLevel !== null ? `${status?.batteryLevel}%` : 'N/A'}</p>
        </div>

        {/* Réseau */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Wifi size={20} className="mx-auto text-[#00E5FF]" />
          <p className="text-[10px] font-mono uppercase text-slate-400">Connexion</p>
          <p className="text-xs font-bold font-mono truncate">{status?.networkType || 'OK'}</p>
        </div>

        {/* Haptique */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Vibrate size={20} className={`mx-auto ${status?.hapticsEnabled ? 'text-purple-400' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Haptique</p>
          <p className="text-xs font-bold">{status?.hapticsEnabled ? 'Opérationnel' : 'N/A'}</p>
        </div>

        {/* Wake Lock */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1 text-center">
          <Sun size={20} className={`mx-auto ${wakeLockActive ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
          <p className="text-[10px] font-mono uppercase text-slate-400">Wake Lock</p>
          <p className="text-xs font-bold">{wakeLockActive ? 'Actif' : 'Veille normale'}</p>
        </div>
      </div>

      {/* Banc de Tests Interactif des Périphériques */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. Banc Audio & Sons Web Audio */}
        <div className="p-5 rounded-3xl bg-[#0E1A33] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-white">
              <Volume2 size={16} className="text-[#00E5FF]" /> Synthétiseur Audio d'Interface
            </h4>
            <span className="text-[10px] font-mono text-slate-400">Volume : {Math.round(volumeLevel * 100)}%</span>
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
              <Play size={12} /> Bip NFC Réussi
            </button>
            <button
              onClick={() => handleSoundTest('payment_success')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-[#00E5FF] cursor-pointer"
            >
              <Play size={12} /> Paiement Séquestre
            </button>
            <button
              onClick={() => handleSoundTest('alert')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-amber-400 cursor-pointer"
            >
              <Play size={12} /> Alerte Sentinelle
            </button>
            <button
              onClick={() => handleSoundTest('click')}
              className="p-3 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs font-bold flex items-center justify-center gap-2 text-slate-300 cursor-pointer"
            >
              <Play size={12} /> Clic Tactile
            </button>
          </div>
        </div>

        {/* 2. Banc Haptique, Push & Wake Lock */}
        <div className="p-5 rounded-3xl bg-[#0E1A33] border border-white/10 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-white">
            <Vibrate size={16} className="text-[#FF7A00]" /> Retours Haptiques & Système
          </h4>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleHapticTest('light')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Vibration Légère
            </button>
            <button
              onClick={() => handleHapticTest('success')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-emerald-400 cursor-pointer"
            >
              Vibration Succès
            </button>
            <button
              onClick={() => handleHapticTest('warning')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-amber-400 cursor-pointer"
            >
              Vibration Alerte
            </button>
            <button
              onClick={() => handleHapticTest('error')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-rose-400 cursor-pointer"
            >
              Vibration Erreur
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
            <button
              onClick={handlePushTest}
              className="p-2.5 rounded-xl bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bell size={13} /> Tester Push Alert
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

      {/* Journal des Incidents & Auto-Healing IA Master */}
      <div className="p-6 rounded-3xl bg-[#0A1120] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-[#00E5FF]" />
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white">
              Télémétrie des Incidents & Auto-Healing IA Master
            </h4>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            {incidents.length} incident(s) journalisé(s)
          </span>
        </div>

        <div className="space-y-2.5 max-h-64 overflow-y-auto">
          {incidents.map((inc) => (
            <div 
              key={inc.id}
              className="p-3.5 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between gap-3 text-xs"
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

              <div className="text-right shrink-0">
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                  inc.auto_heal_status === 'AUTO_HEALED' 
                    ? 'bg-emerald-500/20 text-emerald-400' 
                    : inc.auto_heal_status === 'ESCALATED_IA_MASTER'
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {inc.auto_heal_status}
                </span>
              </div>
            </div>
          ))}

          {incidents.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-xs font-mono">
              🟢 Aucun incident système détecté. Tous les modules opèrent à 100% de résilience.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
