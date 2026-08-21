'use client';

import { useState, useEffect } from 'react';

export type NetworkQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'offline';

export interface NetworkStatus {
  isOnline: boolean;
  quality: NetworkQuality;
  type: string; // wifi, cellular, etc.
  downlink?: number; // Mbps
  rtt?: number; // ms
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    quality: 'excellent',
    type: 'unknown'
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateStatus = () => {
      const isOnline = navigator.onLine;
      
      // Récupérer les informations étendues si disponibles (Chrome/Android)
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      
      let quality: NetworkQuality = 'excellent';
      let type = 'unknown';
      let downlink: number | undefined;
      let rtt: number | undefined;

      if (!isOnline) {
        quality = 'offline';
        type = 'none';
      } else if (conn) {
        type = conn.type || 'cellular';
        downlink = conn.downlink;
        rtt = conn.rtt;
        
        // Estimation de la qualité basée sur la vitesse et la latence
        if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') {
          quality = 'poor';
        } else if (conn.effectiveType === '3g') {
          quality = 'fair';
        } else if (conn.effectiveType === '4g') {
          if (conn.downlink && conn.downlink > 5 && conn.rtt && conn.rtt < 100) {
            quality = 'excellent';
          } else {
            quality = 'good';
          }
        }
      }

      setStatus({
        isOnline,
        quality,
        type,
        downlink,
        rtt
      });
    };

    // Écouter les événements natifs
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    
    // Écouter les changements de connexion (Chrome)
    const conn = (navigator as any).connection;
    if (conn) {
      conn.addEventListener('change', updateStatus);
    }

    // Calcul initial
    updateStatus();

    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
      if (conn) {
        conn.removeEventListener('change', updateStatus);
      }
    };
  }, []);

  return status;
}
