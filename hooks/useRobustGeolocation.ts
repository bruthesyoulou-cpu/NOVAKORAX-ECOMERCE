'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  source: 'gps' | 'network' | 'places' | 'manual';
  addressName?: string;
  timestamp: number;
}

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

export function useRobustGeolocation() {
  const [coords, setCoords] = useState<GpsCoordinates | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('prompt');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const checkPermission = async () => {
    if (typeof window === 'undefined' || !navigator.permissions) {
      setPermissionStatus('unsupported');
      return;
    }
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setPermissionStatus(result.state as PermissionStatus);
      result.onchange = () => {
        setPermissionStatus(result.state as PermissionStatus);
      };
    } catch (e) {
      setPermissionStatus('prompt');
    }
  };

  useEffect(() => {
    checkPermission();
    return () => {
      stopGpsTracking();
    };
  }, []);

  // Arrêt du suivi GPS
  const stopGpsTracking = () => {
    if (typeof window !== 'undefined' && watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  // --- MODE NORMAL : GPS HAUTE PRÉCISION ---
  const startGpsTracking = (onUpdate?: (coords: GpsCoordinates) => void) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError("Le GPS matériel n'est pas supporté par cet appareil.");
      triggerFallbackChain();
      return;
    }

    setLoading(true);
    setError(null);

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 8000, // Timeout de 8 secondes avant d'enclencher les fallbacks
      maximumAge: 0
    };

    const successHandler = (position: GeolocationPosition) => {
      const newCoords: GpsCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        source: 'gps',
        timestamp: position.timestamp
      };
      setCoords(newCoords);
      setPermissionStatus('granted');
      setLoading(false);
      if (onUpdate) onUpdate(newCoords);
    };

    const errorHandler = (err: GeolocationPositionError) => {
      console.warn("Erreur GPS matériel (Code " + err.code + ") : " + err.message);
      
      let errMsg = "Erreur de géolocalisation.";
      if (err.code === err.PERMISSION_DENIED) {
        setPermissionStatus('denied');
        errMsg = "Permission GPS refusée.";
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        errMsg = "Coordonnées GPS matérielles indisponibles.";
      } else if (err.code === err.TIMEOUT) {
        errMsg = "Délai d'attente de localisation GPS dépassé.";
      }
      setError(errMsg);
      
      // Déclencher automatiquement la chaîne de secours (Fallback Chain)
      triggerFallbackChain();
    };

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      successHandler,
      errorHandler,
      options
    );
  };

  // --- CHAÎNE DE SECOURS AUTOMATIQUE ---
  const triggerFallbackChain = async () => {
    toast.warning("GPS matériel indisponible. Enclenchement de la procédure de secours...");
    
    // FALLBACK 1 : Localisation IP / Réseau
    const networkSuccess = await fetchNetworkLocation();
    if (networkSuccess) {
      toast.success("Position réseau récupérée avec succès ! (Secours IP)");
      return;
    }

    // Si l'IP échoue (offline), inviter l'utilisateur à épingler ou saisir l'adresse
    toast.info("Veuillez saisir votre adresse ou épingler votre position sur la carte.");
  };

  // --- SECOURS 1 : GÉOLOCALISATION RESEAU / IP ---
  const fetchNetworkLocation = async (): Promise<boolean> => {
    setLoading(true);
    try {
      // Appel à un service d'IP géolocalisation gratuit
      const res = await fetch('https://ipapi.co/json/');
      if (!res.ok) throw new Error("Erreur de requête IP Geolocation.");
      const data = await res.json();
      
      if (data.latitude && data.longitude) {
        const netCoords: GpsCoordinates = {
          latitude: data.latitude,
          longitude: data.longitude,
          accuracy: 5000, // Précision estimée à 5 km
          source: 'network',
          addressName: `${data.city || ''}, ${data.country_name || ''} (Réseau)`,
          timestamp: Date.now()
        };
        setCoords(netCoords);
        setLoading(false);
        return true;
      }
    } catch (e) {
      console.warn("Échec du secours IP Réseau, utilisation de coordonnées par défaut (Abidjan) :", e);
    }

    // Coordonnées par défaut (Abidjan, Côte d'Ivoire) si tout est hors ligne
    const defaultCoords: GpsCoordinates = {
      latitude: 5.3096,
      longitude: -4.0127,
      accuracy: 10000,
      source: 'network',
      addressName: "Abidjan, Côte d'Ivoire (Défaut hors ligne)",
      timestamp: Date.now()
    };
    setCoords(defaultCoords);
    setLoading(false);
    return false;
  };

  // --- SECOURS 2 : RECHERCHE D'ADRESSE TEXTUELLE (Places Autocomplete) ---
  const geocodeAddressText = async (address: string): Promise<boolean> => {
    if (!address) return false;
    setLoading(true);
    try {
      // Appel à l'API de géocodage OpenStreetMap Nominatim (Gratuit, sans clé API)
      const encodedAddress = encodeURIComponent(address);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodedAddress}`, {
        headers: { 'User-Agent': 'Novakorax-Streetwear-App' }
      });
      
      if (!res.ok) throw new Error("Erreur API Geocoding");
      
      const results = await res.json();
      if (results && results.length > 0) {
        const item = results[0];
        const placeCoords: GpsCoordinates = {
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
          accuracy: 50, // Précision adresse estimée
          source: 'places',
          addressName: item.display_name,
          timestamp: Date.now()
        };
        setCoords(placeCoords);
        setLoading(false);
        toast.success(`Adresse validée : ${item.display_name.split(',')[0]}`);
        return true;
      }
    } catch (err) {
      console.error("Erreur de géocodage textuel :", err);
    }

    // Fallback simulation de géocodage local si Nominatim est inaccessible
    setLoading(false);
    toast.error("Impossible de géocoder l'adresse. Veuillez l'épingler manuellement.");
    return false;
  };

  // --- SECOURS 3 : ÉPINGLAGE MANUEL (Pin-Drop Override) ---
  const setManualLocation = (latitude: number, longitude: number, addressName: string = "Position épinglée manuellement") => {
    const manualCoords: GpsCoordinates = {
      latitude,
      longitude,
      accuracy: 10, // Précision utilisateur arbitraire
      source: 'manual',
      addressName,
      timestamp: Date.now()
    };
    setCoords(manualCoords);
    toast.success("Position enregistrée manuellement.");
  };

  return {
    coords,
    permissionStatus,
    loading,
    error,
    startGpsTracking,
    stopGpsTracking,
    fetchNetworkLocation,
    geocodeAddressText,
    setManualLocation
  };
}
