'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export type ShareDataPayload = {
  title: string;
  text: string;
  url?: string;
};

export function useNativeShare() {
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof (navigator as any).share === 'function') {
      setIsSupported(true);
    }
  }, []);

  const share = async (payload: ShareDataPayload) => {
    if (typeof window === 'undefined') return false;

    // S'assurer que le payload a au moins un des champs requis
    const shareData = {
      title: payload.title,
      text: payload.text,
      url: payload.url || window.location.href
    };

    if (typeof (navigator as any).share === 'function') {
      try {
        await (navigator as any).share(shareData);
        toast.success("Contenu partagé avec succès ! 🚀");
        return true;
      } catch (e: any) {
        // Ignorer l'erreur si l'utilisateur annule le partage
        if (e.name !== 'AbortError') {
          console.warn("Erreur Web Share :", e);
          return fallbackCopy(shareData);
        }
        return false;
      }
    } else {
      return fallbackCopy(shareData);
    }
  };

  const fallbackCopy = (data: ShareDataPayload) => {
    try {
      const shareUrl = data.url || window.location.href;
      const textToCopy = `${data.title}\n${data.text}\n${shareUrl}`;
      
      navigator.clipboard.writeText(textToCopy);
      toast.success("📋 Copié dans le presse-papier ! Vous pouvez maintenant le coller.");
      return true;
    } catch (err) {
      console.error("Erreur presse-papier :", err);
      toast.error("Impossible de copier ou de partager ce contenu.");
      return false;
    }
  };

  return {
    isSupported,
    share
  };
}
