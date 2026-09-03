'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Smartphone, Wifi, Battery, Fingerprint, Radio, Zap } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { playSystemTone, triggerHaptic } from '@/lib/hardware/deviceBridge';
import { toast } from 'sonner';

export default function AdminDeviceBridgeTab() {
  const [hardware, setHardware] = useState<any>({});
  const [dbPing, setDbPing] = useState<number | null>(null);

  useEffect(() => {
    // 1. Télémétrie BDD Supabase Ping
    const pingDB = async () => {
      const start = performance.now();
      await supabase.from('system_incidents').select('id').limit(1);
      setDbPing(Math.round(performance.now() - start));
    };
    pingDB();

    // 2. Hardware Local Check
    const checkHardware = async () => {
      const isBrowser = typeof window !== 'undefined';
      if (!isBrowser) return;

      const nfc = 'NDEFReader' in window ? 'Actif' : 'Non Supporté';
      const bt = (navigator as any).bluetooth ? 'Autorisé' : 'Bloqué';
      const wl = 'wakeLock' in navigator ? 'Supporté' : 'Non Supporté';
      const net = (navigator as any).connection?.effectiveType || (navigator.onLine ? 'En ligne' : 'Hors ligne');
      
      let bio = 'Inconnu';
      if (window.PublicKeyCredential) {
        bio = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable() ? 'Prêt' : 'Indisponible';
      }

      let bat = 'Inconnu';
      if ('getBattery' in navigator) {
        try {
          const b: any = await (navigator as any).getBattery();
          bat = `${Math.round(b.level * 100)}%`;
        } catch (_) { bat = 'Masqué (iOS)'; }
      }

      setHardware({ nfc, bt, wl, net, bio, bat });
    };

    checkHardware();
  }, []);

  const testAudio = (type: any) => { playSystemTone(type, 0.6); toast.info(`Son système : ${type}`); };
  const testHaptic = () => { triggerHaptic('heavy'); toast.info('Vibration Haptique'); };

  return (
    <div className="p-6 space-y-6 text-white">
      <div className="flex justify-between items-center bg-[#0E244E] p-5 rounded-2xl border border-[#00E5FF]/30">
        <div>
          <h2 className="text-xl font-black uppercase text-[#00E5FF] flex items-center gap-3">
            <Smartphone size={24} /> Supervision Matérielle & Device Bridge
          </h2>
          <p className="text-sm text-slate-400 mt-1">Surveillance des APIs matérielles natives et télémétrie Supabase.</p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase opacity-70">Ping Télémétrie</div>
          <div className="text-2xl font-mono text-emerald-400 font-bold">{dbPing ? `${dbPing} ms` : '...'}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <DiagnosticCard icon={<Fingerprint />} title="Biométrie" value={hardware.bio} />
        <DiagnosticCard icon={<Radio />} title="Puce NFC" value={hardware.nfc} />
        <DiagnosticCard icon={<Zap />} title="Wake Lock" value={hardware.wl} />
        <DiagnosticCard icon={<Battery />} title="Batterie" value={hardware.bat} />
        <DiagnosticCard icon={<Wifi />} title="Réseau" value={hardware.net} />
      </div>

      <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/10">
        <h3 className="font-bold uppercase text-sm mb-4 text-slate-300">Générateurs Matériels (Tests Locaux)</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => testAudio('nfc_beep')} className="px-4 py-2 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded font-bold text-xs uppercase hover:bg-blue-600/40 transition-colors">Test Bip NFC (880Hz)</button>
          <button onClick={() => testAudio('biometric_success')} className="px-4 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded font-bold text-xs uppercase hover:bg-emerald-600/40 transition-colors">Test Biométrie (1046Hz)</button>
          <button onClick={testHaptic} className="px-4 py-2 bg-amber-600/20 text-amber-400 border border-amber-500/30 rounded font-bold text-xs uppercase hover:bg-amber-600/40 transition-colors">Test Haptique</button>
        </div>
      </div>
    </div>
  );
}

function DiagnosticCard({ icon, title, value }: any) {
  const isOk = value?.includes('Prêt') || value?.includes('Actif') || value?.includes('%') || value?.includes('Supporté') || value?.includes('G') || value?.includes('En ligne');
  return (
    <div className="flex items-center gap-4 bg-slate-900/80 border border-white/5 p-4 rounded-xl">
      <div className={`p-3 rounded-lg ${isOk ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
        {icon}
      </div>
      <div>
        <div className="text-[10px] uppercase font-bold opacity-60 tracking-wider">{title}</div>
        <div className={`text-sm font-black ${isOk ? 'text-emerald-400' : 'text-amber-400'}`}>{value || 'Vérification...'}</div>
      </div>
    </div>
  );
}
