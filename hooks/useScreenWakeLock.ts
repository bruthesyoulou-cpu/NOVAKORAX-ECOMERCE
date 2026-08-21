'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

export function useScreenWakeLock() {
  const [isSupported, setIsSupported] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'wakeLock' in navigator) {
      setIsSupported(true);
    }
  }, []);

  const requestWakeLock = async () => {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      console.warn("Screen Wake Lock API n'est pas supporté par ce navigateur.");
      return false;
    }

    try {
      // Libérer l'ancien verrou s'il existe
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
      }

      const lock = await (navigator as any).wakeLock.request('screen');
      wakeLockRef.current = lock;
      setIsActive(true);

      // S'abonner à l'événement de libération automatique (par le système ou par perte de focus)
      lock.addEventListener('release', () => {
        setIsActive(false);
        wakeLockRef.current = null;
        console.log("Le verrou d'écran (Wake Lock) a été libéré.");
      });

      console.log("Écran verrouillé en mode actif (Wake Lock en cours).");
      return true;
    } catch (err: any) {
      console.error("Échec d'acquisition du Wake Lock :", err.message);
      setIsActive(false);
      return false;
    }
  };

  const releaseWakeLock = async () => {
    if (!wakeLockRef.current) return;
    try {
      await wakeLockRef.current.release();
      wakeLockRef.current = null;
      setIsActive(false);
      toast.info("Mise en veille normale de l'écran restaurée.");
    } catch (err: any) {
      console.error("Erreur de libération du Wake Lock :", err.message);
    }
  };

  // Ré-acquisition automatique du verrou lorsque l'onglet redevient visible (spécification W3C)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && isActive) {
        console.log("Application au premier plan : ré-acquisition du Wake Lock...");
        await requestWakeLock();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      // Libérer le verrou lors du démontage du hook
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(console.error);
      }
    };
  }, [isActive]);

  return {
    isSupported,
    isActive,
    requestWakeLock,
    releaseWakeLock
  };
}
