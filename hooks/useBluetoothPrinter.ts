'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export function useBluetoothPrinter() {
  const [device, setDevice] = useState<any>(null);
  const [characteristic, setCharacteristic] = useState<any>(null);
  const [connected, setConnected] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'bluetooth' in navigator) {
      setIsSupported(true);
    }
  }, []);

  // Connexion à l'imprimante thermique ESC/POS
  const connectPrinter = async () => {
    if (typeof window === 'undefined' || !('bluetooth' in navigator)) {
      toast.error("Web Bluetooth non supporté sur cet appareil.");
      return false;
    }

    try {
      toast.loading("Recherche d'imprimantes thermiques Bluetooth...");
      
      // Demander l'appareil Bluetooth avec le profil générique SPP (Serial Port Profile) ou sans filtres
      const selectedDevice = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['00001101-0000-1000-8000-00805f9b34fb', '000018f0-0000-1000-8000-00805f9b34fb']
      });

      setDevice(selectedDevice);
      toast.dismiss();
      toast.loading(`Connexion à ${selectedDevice.name || 'Imprimante'}...`);

      // Établir la connexion GATT
      const server = await selectedDevice.gatt.connect();
      
      // Essayer de récupérer le service d'impression
      let service;
      try {
        service = await server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      } catch (e) {
        // Fallback sur le service série SPP si l'autre échoue
        service = await server.getPrimaryService('00001101-0000-1000-8000-00805f9b34fb');
      }

      // Récupérer les caractéristiques d'écriture
      const characteristics = await service.getCharacteristics();
      const writeChar = characteristics.find((c: any) => c.properties.write || c.properties.writeWithoutResponse);

      if (!writeChar) {
        throw new Error("Caractéristique d'écriture introuvable.");
      }

      setCharacteristic(writeChar);
      setConnected(true);
      
      toast.dismiss();
      toast.success(`Connecté à ${selectedDevice.name || 'Imprimante'} ! 🖨️`);
      return true;
    } catch (err: any) {
      toast.dismiss();
      console.error("Erreur de connexion Bluetooth :", err);
      toast.error(err.message || "Connexion Bluetooth annulée ou échouée.");
      return false;
    }
  };

  // Déconnexion
  const disconnectPrinter = () => {
    if (device && device.gatt.connected) {
      device.gatt.disconnect();
    }
    setDevice(null);
    setCharacteristic(null);
    setConnected(false);
    toast.info("Imprimante déconnectée.");
  };

  // Envoi de commandes brutes ESC/POS (Texte)
  const printText = async (text: string) => {
    if (!characteristic || !connected) {
      toast.error("Aucune imprimante connectée. Veuillez d'abord l'appairer.");
      return false;
    }

    try {
      toast.loading("Impression du reçu en cours...");
      
      // Encodage du texte en ArrayBuffer (UTF-8 ou ISO-8859-1 requis par ESC/POS)
      const encoder = new TextEncoder();
      const data = encoder.encode(text + "\n\n\n"); // Marges d'impression du ticket
      
      // Envoyer par morceaux si la taille dépasse le MTU BLE standard (20 octets)
      const maxChunkSize = 20;
      for (let i = 0; i < data.length; i += maxChunkSize) {
        const chunk = data.slice(i, i + maxChunkSize);
        await characteristic.writeValue(chunk);
      }

      toast.dismiss();
      toast.success("Impression complétée avec succès ! 🎉");
      return true;
    } catch (e: any) {
      toast.dismiss();
      console.error("Erreur d'impression :", e);
      toast.error("Erreur lors de la transmission des données à l'imprimante.");
      return false;
    }
  };

  return {
    isSupported,
    connected,
    deviceName: device?.name || '',
    connectPrinter,
    disconnectPrinter,
    printText
  };
}
