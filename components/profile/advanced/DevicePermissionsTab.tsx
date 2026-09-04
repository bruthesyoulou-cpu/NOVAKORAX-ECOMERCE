'use client';

import React, { useState } from 'react';
import { Vibrate, Volume2, Download, ScanLine, CheckCircle2 } from 'lucide-react';
import { triggerHapticStandard, triggerHapticSuccess } from '@/lib/hardware/hapticFeedback';
import { triggerNativeDeviceDownload } from '@/lib/hardware/nativeFileDownloader';
import { scanNfcTag } from '@/lib/hardware/nfcScanner';
// Note: audioSynthesizer a été créé précédemment
import { playSystemTone } from '@/lib/hardware/audioSynthesizer';
import { toast } from 'sonner';

export default function DevicePermissionsTab({ isDarkMode }: { isDarkMode?: boolean }) {
  const [preferences, setPreferences] = useState({
    haptic: true,
    audio: true,
  });

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    if (key === 'haptic' && !preferences.haptic) triggerHapticStandard();
    if (key === 'audio' && !preferences.audio) playSystemTone('success');
  };

  const handleTestDownload = async () => {
    try {
      // Génération d'un fichier texte factice pour tester le pont système
      const content = "NOVAKORAX - CERTIFICAT DE TEST MATÉRIEL\n\nCeci est un fichier généré localement via la Native File System API.";
      const blob = new Blob([content], { type: 'text/plain' });
      await triggerNativeDeviceDownload(blob, "NKX_Certificat_Test.txt");
      toast.success("Le gestionnaire de téléchargement système a été appelé !");
      if (preferences.haptic) triggerHapticSuccess();
    } catch (err) {
      toast.error("Erreur de téléchargement.");
    }
  };

  const handleTestNFC = async () => {
    toast.info("Approchez une veste NKX certifiée du haut de votre téléphone...", { duration: 5000 });
    const tagData = await scanNfcTag();
    if (tagData) {
      toast.success(`Puce lue avec succès : ${tagData}`);
      if (preferences.haptic) triggerHapticSuccess();
      if (preferences.audio) playSystemTone('success');
    } else {
      toast.error("Lecture NFC annulée ou échouée.");
    }
  };

  return (
    <div className="bg-black/40 border border-white/10 rounded-3xl p-6 space-y-8">
      
      <div>
        <h3 className="text-lg font-black uppercase text-white mb-2">Expérience Sensorielle</h3>
        <p className="text-xs text-slate-400 mb-6">Personnalisez les retours physiques et sonores de votre application Novakorax pour une immersion totale.</p>
        
        <div className="space-y-3">
          {/* Haptique */}
          <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                <Vibrate size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Retours Haptiques</p>
                <p className="text-[10px] text-slate-400">Vibrations de l'appareil lors des interactions</p>
              </div>
            </div>
            <button 
              onClick={() => togglePreference('haptic')}
              className={`w-12 h-6 rounded-full relative transition-colors ${preferences.haptic ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${preferences.haptic ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          {/* Audio */}
          <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#00E5FF]/10 flex items-center justify-center text-[#00E5FF]">
                <Volume2 size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Synthétiseur Audio</p>
                <p className="text-[10px] text-slate-400">Effets sonores natifs (zéro dépendance)</p>
              </div>
            </div>
            <button 
              onClick={() => togglePreference('audio')}
              className={`w-12 h-6 rounded-full relative transition-colors ${preferences.audio ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${preferences.audio ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-white/10" />

      {/* Tests des Ponts Matériels Actifs */}
      <div>
        <h3 className="text-sm font-black uppercase text-white mb-4">Diagnostic du Pont Matériel (Actif)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <button 
            onClick={handleTestDownload}
            className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col items-start gap-2 hover:bg-white/10 hover:border-slate-400 transition-all group"
          >
            <Download size={20} className="text-slate-300 group-hover:text-white" />
            <p className="text-xs font-bold text-white uppercase mt-2">Test File System API</p>
            <p className="text-[10px] text-slate-400 text-left">Génère un fichier de test et invoque le gestionnaire natif du téléphone/PC.</p>
          </button>

          <button 
            onClick={handleTestNFC}
            className="p-4 bg-white/5 border border-[#00E5FF]/20 rounded-2xl flex flex-col items-start gap-2 hover:bg-[#00E5FF]/10 hover:border-[#00E5FF]/50 transition-all group shadow-[0_0_15px_rgba(0,229,255,0.0)] hover:shadow-[0_0_15px_rgba(0,229,255,0.1)]"
          >
            <ScanLine size={20} className="text-[#00E5FF]" />
            <p className="text-xs font-bold text-[#00E5FF] uppercase mt-2">Scanner Puce NFC</p>
            <p className="text-[10px] text-[#00E5FF]/70 text-left">Invoque l'API NDEFReader. Approchez une veste du capteur.</p>
          </button>

        </div>
      </div>
    </div>
  );
}
