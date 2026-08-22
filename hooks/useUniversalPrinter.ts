'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export type PrintFormat = 'card' | 'invoice' | 'receipt';

export function useUniversalPrinter() {
  // --- États pour l'imprimante Bluetooth ---
  const [device, setDevice] = useState<any>(null);
  const [characteristic, setCharacteristic] = useState<any>(null);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  const [isBluetoothSupported, setIsBluetoothSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'bluetooth' in navigator) {
      setIsBluetoothSupported(true);
    }
  }, []);

  // --- 1. IMPRESSION SYSTÈME STANDARD (window.print) ---
  const printSystemElement = (elementId: string, format: PrintFormat): boolean => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return false;
    }

    const element = document.getElementById(elementId);
    if (!element) {
      toast.error(`Élément à imprimer (ID: "${elementId}") introuvable.`);
      return false;
    }

    try {
      // 1. Sauvegarder les classes et styles originaux
      const originalClasses = element.className;
      
      // 2. Déterminer la classe de format correspondante
      let formatClass = 'print-invoice';
      if (format === 'card') formatClass = 'print-card';
      if (format === 'receipt') formatClass = 'print-receipt';

      // 3. Préparer l'élément pour l'impression en lui ajoutant la classe print-target et le format
      element.classList.add('print-target', formatClass);
      document.body.classList.add('printing-in-progress');

      // 4. Lancer le dialogue d'impression système
      window.print();

      // 5. Nettoyer après l'impression (avec un léger délai pour que le spooler d'impression capture l'état)
      setTimeout(() => {
        element.className = originalClasses;
        document.body.classList.remove('printing-in-progress');
      }, 500);

      toast.success("Demande d'impression envoyée au système.");
      return true;
    } catch (err: any) {
      console.error("Erreur d'impression système :", err);
      toast.error("Impossible de lancer l'impression système.");
      return false;
    }
  };

  // --- 2. IMPRESSION DIRECTE BLUETOOTH THERMIQUE (ESC/POS) ---
  const connectBluetoothPrinter = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('bluetooth' in navigator)) {
      toast.error("Web Bluetooth non supporté ou désactivé sur cet appareil.");
      return false;
    }

    try {
      toast.dismiss();
      toast.loading("Recherche d'imprimantes thermiques Bluetooth...");
      
      // Demander l'appareil avec le profil série SPP (Serial Port Profile) ou générique
      const selectedDevice = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['00001101-0000-1000-8000-00805f9b34fb', '000018f0-0000-1000-8000-00805f9b34fb']
      });

      setDevice(selectedDevice);
      toast.dismiss();
      toast.loading(`Connexion à ${selectedDevice.name || 'Imprimante'}...`);

      const server = await selectedDevice.gatt.connect();
      
      let service;
      try {
        service = await server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      } catch (e) {
        service = await server.getPrimaryService('00001101-0000-1000-8000-00805f9b34fb');
      }

      const characteristics = await service.getCharacteristics();
      const writeChar = characteristics.find((c: any) => c.properties.write || c.properties.writeWithoutResponse);

      if (!writeChar) {
        throw new Error("Caractéristique d'écriture ESC/POS introuvable.");
      }

      setCharacteristic(writeChar);
      setBluetoothConnected(true);
      
      toast.dismiss();
      toast.success(`Connecté à ${selectedDevice.name || 'Imprimante'} ! 🖨️`);
      return true;
    } catch (err: any) {
      toast.dismiss();
      console.error("Erreur de connexion Bluetooth :", err);
      toast.error(err.message || "Connexion Bluetooth annulée.");
      return false;
    }
  };

  const disconnectBluetoothPrinter = () => {
    if (device && device.gatt.connected) {
      device.gatt.disconnect();
    }
    setDevice(null);
    setCharacteristic(null);
    setBluetoothConnected(false);
    toast.info("Imprimante déconnectée.");
  };

  // Envoi de commandes ESC/POS
  const printBluetoothReceipt = async (text: string): Promise<boolean> => {
    if (!characteristic || !bluetoothConnected) {
      toast.error("Aucune imprimante Bluetooth connectée.");
      return false;
    }

    try {
      toast.loading("Impression du reçu en cours...");
      
      const encoder = new TextEncoder();
      // ESC/POS : Initialisation (ESC @) + Texte + Découpe papier (GS V 66 0)
      const initCommand = new Uint8Array([0x1B, 0x40]);
      const textBytes = encoder.encode(text + "\n\n\n");
      const cutCommand = new Uint8Array([0x1D, 0x56, 0x42, 0x00]); // Découpe de papier automatique
      
      const data = new Uint8Array(initCommand.length + textBytes.length + cutCommand.length);
      data.set(initCommand, 0);
      data.set(textBytes, initCommand.length);
      data.set(cutCommand, initCommand.length + textBytes.length);

      // Découper en paquets de 20 octets (MTU BLE par défaut) pour éviter la saturation du buffer
      const maxChunkSize = 20;
      for (let i = 0; i < data.length; i += maxChunkSize) {
        const chunk = data.slice(i, i + maxChunkSize);
        await characteristic.writeValue(chunk);
      }

      toast.dismiss();
      toast.success("Ticket imprimé et découpé ! 🎉");
      return true;
    } catch (err: any) {
      toast.dismiss();
      console.error("Erreur de transmission d'impression :", err);
      toast.error("Échec de transmission des données à l'imprimante.");
      return false;
    }
  };

  return {
    isBluetoothSupported,
    bluetoothConnected,
    deviceName: device?.name || '',
    printSystemElement,
    connectBluetoothPrinter,
    disconnectBluetoothPrinter,
    printBluetoothReceipt
  };
}

export default useUniversalPrinter;
