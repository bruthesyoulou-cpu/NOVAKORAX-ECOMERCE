'use client';

import { useState, useEffect, useRef } from 'react';

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  timestamp: number;
}

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

export function useLegalGeolocation() {
  const [gpsCoords, setGpsCoords] = useState<GpsCoordinates | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('prompt');
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // 1. Vérification du statut de la permission via la Permissions API
  const checkPermission = async () => {
    if (typeof window === 'undefined' || !navigator.permissions) {
      setPermissionStatus('unsupported');
      return;
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setPermissionStatus(result.state as PermissionStatus);

      // S'abonner aux changements d'état
      result.onchange = () => {
        setPermissionStatus(result.state as PermissionStatus);
      };
    } catch (e) {
      // Fallback si query('geolocation') n'est pas supporté
      setPermissionStatus('prompt');
    }
  };

  useEffect(() => {
    checkPermission();
    return () => {
      stopTracking();
    };
  }, []);

  // 2. Lancement du suivi continu avec haute précision
  const startTracking = (onUpdate?: (coords: GpsCoordinates) => void) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par cet appareil.");
      setPermissionStatus('unsupported');
      return;
    }

    setError(null);

    // Options strictes : haute précision et pas de cache obsolète
    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    const successHandler = (position: GeolocationPosition) => {
      const newCoords: GpsCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        altitude: position.coords.altitude,
        timestamp: position.timestamp
      };

      setGpsCoords(newCoords);
      setPermissionStatus('granted');
      if (onUpdate) onUpdate(newCoords);
    };

    const errorHandler = (err: GeolocationPositionError) => {
      console.warn("Erreur de suivi GPS :", err.message);
      let errMsg = "Erreur de géolocalisation.";
      if (err.code === err.PERMISSION_DENIED) {
        setPermissionStatus('denied');
        errMsg = "L'accès à la localisation a été refusé par l'utilisateur.";
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        errMsg = "Les coordonnées GPS ne sont pas disponibles.";
      } else if (err.code === err.TIMEOUT) {
        errMsg = "Délai d'attente de localisation dépassé.";
      }
      setError(errMsg);
    };

    // Stopper le tracking en cours s'il y en a un
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      successHandler,
      errorHandler,
      options
    );
  };

  // 3. Arrêt du suivi
  const stopTracking = () => {
    if (typeof window !== 'undefined' && watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  // 4. Acquisition instantanée unique de haute précision
  const getInstantLocation = (): Promise<GpsCoordinates> => {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        reject(new Error("La géolocalisation n'est pas supportée."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: GpsCoordinates = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            timestamp: position.timestamp
          };
          setGpsCoords(coords);
          setPermissionStatus('granted');
          resolve(coords);
        },
        (err) => {
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    });
  };

  return {
    gpsCoords,
    permissionStatus,
    error,
    startTracking,
    stopTracking,
    getInstantLocation
  };
}
