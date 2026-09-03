'use client';

import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';

export default function PwaInstallPromptBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Écoute de l'événement natif Chrome/Android
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Enregistrement du Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        console.log('Service Worker registered with scope:', registration.scope);
      }).catch((err) => {
        console.error('Service Worker registration failed:', err);
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    triggerHapticClick();
    
    // Affiche le prompt natif du navigateur
    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      // Enregistrement en base de données sans .catch()
      const logInstall = async () => {
        try {
          // On déduit la plateforme de façon basique pour la télémétrie
          const platform = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'iOS' : 'Android/Desktop';
          const browser = /Chrome/.test(navigator.userAgent) ? 'Chrome' : 'Safari/Other';

          await supabase.rpc('log_pwa_install_event', {
            p_platform: platform,
            p_browser: browser
          });
        } catch (err) {}
      };
      
      logInstall();
    }
    
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 p-4 md:p-6 animate-slideUp">
      <div className="max-w-md mx-auto bg-black/80 backdrop-blur-2xl border border-amber-500/30 rounded-3xl p-5 shadow-2xl flex items-center justify-between gap-4">
        
        <div className="flex-1">
          <h4 className="text-white font-bold text-sm tracking-wide">
            📲 Application Novakorax
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Installez l'application Novakorax sur votre écran d'accueil pour un accès instantané et une vitesse optimale.
          </p>
        </div>

        <div className="flex flex-col gap-2 items-center shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-black text-xs uppercase rounded-xl transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] flex items-center gap-1.5"
          >
            <Download size={14} />
            Installer
          </button>
          <button 
            onClick={handleClose}
            className="text-[10px] text-slate-500 hover:text-white uppercase font-bold flex items-center gap-1"
          >
            <X size={12} /> Plus tard
          </button>
        </div>
      </div>
    </div>
  );
}
