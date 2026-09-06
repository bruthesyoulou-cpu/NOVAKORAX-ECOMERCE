'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Truck, QrCode, Camera, PenTool, Wifi, WifiOff, CheckCircle2, ShieldCheck, Phone, MessageSquare, Navigation, X, Send, Mic, PhoneOff, KeyRound, Check, Mail, Lock, User, FileText, Upload, Globe, Menu, Bell, AlertCircle, CheckCheck, LogOut } from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import DeliverySignaturePad from './DeliverySignaturePad';
import DeliveryPhotoCapture from './DeliveryPhotoCapture';
import DeliveryAdvancedIdVerification from './DeliveryAdvancedIdVerification';
import DeliveryCourierStats from './DeliveryCourierStats';
import DeliveryAIOptimizer from './DeliveryAIOptimizer';
import DeliveryBlockchainBadge from './DeliveryBlockchainBadge';
import DeliveryAdminSyncPanel from './DeliveryAdminSyncPanel';
import UnifiedDeliveryDrawer from './UnifiedDeliveryDrawer';
import CourierAvailabilityToggle from './CourierAvailabilityToggle';
import DeliveryMissionsMap from './DeliveryMissionsMap';
import MissionsList from './MissionsList';
import ProofOfDeliveryModal from './ProofOfDeliveryModal';
import CourierWalletModal from './CourierWalletModal';
import DeliveryStatsReport from './DeliveryStatsReport';
import CourierKycViewerModal from './CourierKycViewerModal';
import DeliveryEmergencyModal from './DeliveryEmergencyModal';
import SwitchToMarketButton from './SwitchToMarketButton';
import OfflineSyncBadge from './OfflineSyncBadge';
import QuickSupportAction from './QuickSupportAction';
import DeliverySettingsModal from './DeliverySettingsModal';
import { useDeliverySettings } from '@/hooks/useDeliverySettings';
import { DeliveryOfflineManager } from '@/utils/deliveryOfflineSync';
import { supabase } from '@/utils/supabaseClient';
import { useRobustGeolocation } from '@/hooks/useRobustGeolocation';
import { useScreenWakeLock } from '@/hooks/useScreenWakeLock';
import { Printer } from 'lucide-react';
import { triggerHapticClick, triggerHapticSuccess, triggerHapticWarning, triggerHapticError } from '@/utils/haptic';
import ContextualHelpDrawer from '@/components/common/ContextualHelpDrawer';
import TermsAndConductModal from '@/components/legal/TermsAndConductModal';

// --- HOOK IMPRESSION UNIVERSELLE & BLUETOOTH EMBARQUÉ ---
function useUniversalPrinter() {
  const [device, setDevice] = useState<any>(null);
  const [characteristic, setCharacteristic] = useState<any>(null);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  const [isBluetoothSupported, setIsBluetoothSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'bluetooth' in navigator) {
      setIsBluetoothSupported(true);
    }
  }, []);

  const printSystemElement = (elementId: string, format: 'card' | 'invoice' | 'receipt'): boolean => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error(`Élément à imprimer introuvable.`);
      return false;
    }
    try {
      const originalClasses = element.className;
      let formatClass = 'print-invoice';
      if (format === 'card') formatClass = 'print-card';
      if (format === 'receipt') formatClass = 'print-receipt';

      element.classList.add('print-target', formatClass);
      document.body.classList.add('printing-in-progress');
      window.print();
      setTimeout(() => {
        element.className = originalClasses;
        document.body.classList.remove('printing-in-progress');
      }, 500);
      toast.success("Demande d'impression envoyée.");
      return true;
    } catch (err: any) {
      console.error("Erreur d'impression système :", err);
      toast.error("Impossible de lancer l'impression.");
      return false;
    }
  };

  const connectBluetoothPrinter = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('bluetooth' in navigator)) {
      toast.error("Le Web Bluetooth n'est pas supporté par ce navigateur.");
      return false;
    }
    try {
      toast.loading("Recherche d'imprimantes Bluetooth...");
      const selectedDevice = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455',
          0x18f0,
        ]
      });
      const server = await selectedDevice.gatt.connect();
      const services = await server.getPrimaryServices();
      let writeChar = null;
      for (const service of services) {
        const characteristics = await service.getCharacteristics();
        for (const char of characteristics) {
          if (char.properties.write || char.properties.writeWithoutResponse) {
            writeChar = char;
            break;
          }
        }
        if (writeChar) break;
      }
      if (!writeChar) {
        toast.dismiss();
        toast.error("Caractéristique d'écriture introuvable.");
        return false;
      }
      setDevice(selectedDevice);
      setCharacteristic(writeChar);
      setBluetoothConnected(true);
      toast.dismiss();
      toast.success(`Connecté : ${selectedDevice.name || 'Imprimante thermique'}`);
      return true;
    } catch (err: any) {
      toast.dismiss();
      console.error("Erreur Bluetooth :", err);
      toast.error("Connexion Bluetooth annulée.");
      return false;
    }
  };

  const disconnectBluetoothPrinter = () => {
    if (device && device.gatt && device.gatt.connected) {
      device.gatt.disconnect();
    }
    setDevice(null);
    setCharacteristic(null);
    setBluetoothConnected(false);
    toast.info("Imprimante Bluetooth déconnectée.");
  };

  const printBluetoothReceipt = async (text: string): Promise<boolean> => {
    if (!characteristic) {
      toast.error("Aucune imprimante connectée.");
      return false;
    }
    try {
      toast.loading("Impression en cours...");
      const encoder = new TextEncoder();
      const initCommand = new Uint8Array([0x1B, 0x40]);
      const alignCenter = new Uint8Array([0x1B, 0x61, 0x01]);
      const cutPaper = new Uint8Array([0x1D, 0x56, 0x41, 0x03]);
      const textData = encoder.encode(text + '\n\n\n');

      const fullPayload = new Uint8Array(initCommand.length + alignCenter.length + textData.length + cutPaper.length);
      fullPayload.set(initCommand, 0);
      fullPayload.set(alignCenter, initCommand.length);
      fullPayload.set(textData, initCommand.length + alignCenter.length);
      fullPayload.set(cutPaper, initCommand.length + alignCenter.length + textData.length);

      const CHUNK_SIZE = 100;
      for (let i = 0; i < fullPayload.length; i += CHUNK_SIZE) {
        const chunk = fullPayload.slice(i, i + CHUNK_SIZE);
        await characteristic.writeValue(chunk);
      }
      toast.dismiss();
      toast.success("Ticket imprimé ! 🎉");
      return true;
    } catch (err: any) {
      toast.dismiss();
      console.error("Erreur d'impression :", err);
      toast.error("Échec de transmission des données.");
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

type DeliveryAppHubProps = {
  isDarkMode: boolean;
};

type ActiveOrder = {
  id: string;
  client: string;
  clientPhone: string;
  address: string;
  items: string;
  amount: string;
  status?: string;
};

type DeliveryNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'order' | 'admin' | 'system';
  read: boolean;
};

export default function DeliveryAppHub({ isDarkMode }: DeliveryAppHubProps) {
  const { handleSignOut } = useAuthSignOut();
  const { settings, openNavigation } = useDeliverySettings();
  const [isMounted, setIsMounted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  // État pour gérer le menu mobile du dashboard livreur
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  // --- ÉTATS DE NOTIFICATIONS & MESSAGES EN DIRECT ---
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notifications, setNotifications] = useState<DeliveryNotification[]>([
    { id: 'notif-1', title: '📦 Nouvelle commande assignée', message: 'La commande CMD-9081 vient de vous être affectée par le dispatcher.', time: '10:15', type: 'order', read: false },
    { id: 'notif-2', title: '🤝 Redevance FHT', message: 'Rappel : Chaque livraison valide une contribution solidaire automatique de 1 000 FCFA.', time: '09:30', type: 'system', read: false },
    { id: 'notif-3', title: '🛡️ Validation Admin', message: 'Votre compte livreur Pro a été certifié par le registre Card 22.', time: 'Hier', type: 'admin', read: true },
  ]);

  // --- ÉTATS D'AUTHENTIFICATION & ONBOARDING PRO ---
  const [authStep, setAuthStep] = useState<'login' | 'register' | 'verify_email' | 'id_verification' | 'pending_admin' | 'dashboard'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [otpCode, setOtpCode] = useState('');

  // --- ÉTATS DE LIVRAISON & INTERACTION ---
  const [activeModal, setActiveModal] = useState<'verify' | 'signature' | 'photo' | null>(null);
  const [verificationMode, setVerificationMode] = useState<'qr' | 'code'>('qr');
  const [inputOrderNumber, setInputOrderNumber] = useState('');
  
  const [selectedOrder, setSelectedOrder] = useState<ActiveOrder | null>(null);
  const [blockchainHash, setBlockchainHash] = useState<string | null>(null);
  const [capturedSignature, setCapturedSignature] = useState<string | null>(null);
  const [clientIsAbsent, setClientIsAbsent] = useState(false);

  // Modals d'Innovations Terrain
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showPoDModal, setShowPoDModal] = useState(false);
  const [selectedMission, setSelectedMission] = useState<ActiveOrder | null>(null);
  const [activeSection, setActiveSection] = useState<'missions' | 'scanner' | 'wallet' | 'stats' | 'kyc' | 'settings'>('missions');

  // Popups d'appel, chat et notifications
  const [activeCallOrder, setActiveCallOrder] = useState<ActiveOrder | null>(null);
  const [activeChatOrder, setActiveChatOrder] = useState<ActiveOrder | null>(null);
  const [chatMessages, setChatMessages] = useState<{ sender: 'client' | 'admin' | 'courier'; text: string; time: string }[]>([
    { sender: 'admin', text: 'Bienvenue sur Novakorax Delivery. Suivez bien les consignes sanitaires et de livraison.', time: '09:00' },
    { sender: 'client', text: 'Bonjour, je suis disponible à l’adresse indiquée.', time: '10:30' },
  ]);
  const [inputMessage, setInputMessage] = useState('');

  // --- SUIVI GPS DE SECOURS ET IMPRESSION UNIVERSELLE ---
  const { startGpsTracking, stopGpsTracking, coords: gpsCoords } = useRobustGeolocation();
  const { requestWakeLock, releaseWakeLock } = useScreenWakeLock();
  const { printSystemElement, connectBluetoothPrinter, disconnectBluetoothPrinter, printBluetoothReceipt, bluetoothConnected, deviceName } = useUniversalPrinter();

  // Démarrage/Arrêt du suivi automatique et verrou d'écran lorsque le livreur est sur son tableau de bord
  useEffect(() => {
    if (authStep === 'dashboard') {
      startGpsTracking();
      requestWakeLock();
    } else {
      stopGpsTracking();
      releaseWakeLock();
    }
    return () => {
      stopGpsTracking();
      releaseWakeLock();
    };
  }, [authStep]);

  // Diffusion WebSocket (Supabase Realtime) toutes les 10 secondes pour chaque commande assignée
  useEffect(() => {
    if (!gpsCoords || authStep !== 'dashboard') return;

    const interval = setInterval(() => {
      ordersList.forEach((order) => {
        const trackingChannel = supabase.channel(`delivery_tracking_${order.id}`);
        trackingChannel.send({
          type: 'broadcast',
          event: 'location_update',
          payload: {
            orderId: order.id,
            courierId: authEmail || 'livreur_pro_01',
            latitude: gpsCoords.latitude,
            longitude: gpsCoords.longitude,
            accuracy: gpsCoords.accuracy,
            timestamp: Date.now()
          }
        });
      });
      // Diffusion également sur le canal de démo global de la carte
      const globalGpsChannel = supabase.channel('novakorax-delivery-gps');
      globalGpsChannel.send({
        type: 'broadcast',
        event: 'gps_update',
        payload: {
          senderCourierId: authEmail || 'livreur_pro_01',
          lat: gpsCoords.latitude,
          lng: gpsCoords.longitude,
          progress: 50 // valeur démo de progression
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [gpsCoords, authStep, authEmail]);

  useEffect(() => {
    setIsMounted(true);
    setIsOnline(navigator.onLine);

    const savedEmail = localStorage.getItem('novakorax_courier_email');
    if (savedEmail) {
      setAuthEmail(savedEmail);
      setRememberMe(true);
    }

    const handleOnline = () => {
      setIsOnline(true);
      DeliveryOfflineManager.syncWithServer().then((count) => {
        if (count > 0) toast.success(`Synchronisation de ${count} livraisons hors-ligne réussie !`);
      });
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("Toutes les notifications ont été marquées comme lues.");
  };

  const [ordersList, setOrdersList] = useState<ActiveOrder[]>([]);
  
  const fetchOrders = React.useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('deliveries')
        .select('*')
        .in('status', ['pending', 'assigned', 'in_transit']);
      
      if (data && !error) {
        const formattedOrders = data.map(d => ({
          id: d.order_number,
          client: d.receiver_name,
          clientPhone: d.receiver_phone,
          address: d.receiver_address,
          items: `Colis ${d.parcel_type}`,
          amount: `${d.cash_to_collect} FCFA`,
          status: d.status
        }));
        setOrdersList(formattedOrders);
      }
    } catch (err) {}
  }, []);

  useEffect(() => {
    fetchOrders();

    // 2. Realtime subscription via Broadcast (or Postgres changes)
    // We already broadcast 'new_parcel_alert' on 'novakorax-delivery-gps'
    const channel = supabase.channel('novakorax-delivery-gps-orders');
    channel.on('broadcast', { event: 'new_parcel_alert' }, (payload) => {
      // Re-fetch to get the fresh data when a new parcel is broadcasted
      fetchOrders();
      toast.success('Nouveau colis disponible sur le réseau !');
    }).subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  if (!isMounted) {
    return null;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleAcceptMission = async (mission: ActiveOrder) => {
    try {
      toast.loading("Assignation de la course...");
      const { error } = await supabase
        .from('deliveries')
        .update({ status: 'assigned', courier_id: authEmail || 'COUR-01' })
        .eq('order_number', mission.id);

      toast.dismiss();
      if (error) {
        console.error(error);
        toast.error("Échec de l'assignation.");
      } else {
        toast.success(`La course ${mission.id} vous est maintenant assignée !`);
        // Notify others
        supabase.channel('novakorax-delivery-gps-orders').send({
          type: 'broadcast',
          event: 'new_parcel_alert',
          payload: { order_number: mission.id }
        });
      }
    } catch (err) {
      toast.dismiss();
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail) {
      toast.error("Veuillez entrer une adresse mail valide.");
      return;
    }
    toast.success(`Lien d'approbation envoyé à ${authEmail} ! Vérifiez votre boîte mail.`);
    setAuthStep('verify_email');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rememberMe) {
      localStorage.setItem('novakorax_courier_email', authEmail);
    } else {
      localStorage.removeItem('novakorax_courier_email');
    }
    toast.success("Connexion réussie ! Accès au panel livreur.");
    setAuthStep('dashboard');
  };

  const handleSocialLogin = (provider: string) => {
    toast.success(`Connexion avec ${provider} réussie ! Vérification du compte...`);
    setAuthStep('dashboard');
  };

  const simulateAdminValidation = () => {
    toast.success("Validation Admin (Card 22) reçue ! Accès complet accordé.");
    setAuthStep('dashboard');
  };

  const handleStartValidation = (order: ActiveOrder) => {
    setSelectedOrder(order);
    setInputOrderNumber('');
    setClientIsAbsent(false);
    setActiveModal('verify');
  };

  const handleVerifySuccess = () => {
    if (verificationMode === 'code') {
      if (!selectedOrder || inputOrderNumber.trim().toUpperCase() !== selectedOrder.id.toUpperCase()) {
        toast.error("Numéro de commande incorrect. Vérifiez la référence.");
        return;
      }
    }
    toast.success("Colis déverrouillé avec succès ! Veuillez procéder à la signature.");
    setActiveModal('signature');
  };

  const handleExportInvoicePDF = async (order: ActiveOrder) => {
    try {
      toast.loading("Génération du reçu de commande...");
      const { jsPDF } = await import('jspdf');
      
      const pdf = new jsPDF();
      
      // Style en-tête
      pdf.setFillColor(3, 7, 18); // #030712
      pdf.rect(0, 0, 210, 40, 'F');
      
      pdf.setTextColor(0, 229, 255); // #00E5FF
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(22);
      pdf.text("NOVAKORAX", 15, 25);
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.text("REÇU DE COMMANDE SÉCURISÉ", 140, 25);
      
      // Informations Facture
      pdf.setTextColor(3, 7, 18);
      pdf.setFontSize(12);
      pdf.text(`Réf Commande : ${order.id}`, 15, 55);
      pdf.text(`Date : ${new Date().toLocaleDateString()}`, 15, 62);
      
      pdf.setFontSize(10);
      pdf.text("DESTINATAIRE :", 15, 75);
      pdf.setFont("helvetica", "normal");
      pdf.text(`Client : ${order.client}`, 15, 82);
      pdf.text(`Téléphone : ${order.clientPhone}`, 15, 87);
      pdf.text(`Adresse : ${order.address}`, 15, 92);
      
      // Détail Articles
      pdf.setFont("helvetica", "bold");
      pdf.text("DESCRIPTION DES ARTICLES", 15, 110);
      pdf.line(15, 112, 195, 112);
      
      pdf.setFont("helvetica", "normal");
      pdf.text(order.items, 15, 120);
      pdf.text("Frais de livraison", 15, 127);
      pdf.text("1 000 FCFA (Redevance solidaire FHT)", 15, 134);
      
      // Totaux
      pdf.line(15, 142, 195, 142);
      pdf.setFont("helvetica", "bold");
      pdf.text(`Montant Total Payé : ${order.amount}`, 140, 150);
      
      // Pied de page
      pdf.setFontSize(8);
      pdf.setTextColor(120, 120, 120);
      pdf.text("Ce reçu électronique fait foi de paiement et de preuve légale de livraison.", 15, 190);
      pdf.text("Novakorax Platform 2026 - Conforme règles RGPD & FHT.", 15, 195);
      
      pdf.save(`recu_${order.id.toLowerCase()}.pdf`);
      toast.dismiss();
      toast.success("Reçu de commande PDF généré ! 📄");
    } catch (e) {
      toast.dismiss();
      console.error(e);
      toast.error("Erreur lors de la génération du PDF.");
    }
  };

  const handleSignatureSaved = (signatureBase64: string) => {
    setCapturedSignature(signatureBase64);
    setActiveModal('photo');
    triggerHapticClick();
    toast.success("Signature digitale enregistrée ! Veuillez prendre la photo de confirmation.");
  };

  const handleClientAbsent = () => {
    setClientIsAbsent(true);
    setCapturedSignature(null);
    setActiveModal('photo');
    triggerHapticWarning();
    toast.warning("Client absent : La photo du colis sera envoyée au serveur et au client.");
  };

  const handlePhotoCaptured = (photoBase64: string) => {
    if (!selectedOrder) return;

    const hash = DeliveryOfflineManager.generateBlockchainHash(selectedOrder.id);
    setBlockchainHash(hash);

    const proof = {
      orderId: selectedOrder.id,
      courierId: authEmail || 'livreur_pro_01',
      timestamp: Date.now(),
      status: isOnline ? ('delivered' as const) : ('pending_sync' as const),
      signatureData: capturedSignature || undefined,
      photoUri: photoBase64,
      blockchainHash: hash,
      clientAbsent: clientIsAbsent,
      donationAmount: 1000
    };

    if (isOnline) {
      triggerHapticSuccess();
      if (clientIsAbsent) {
        toast.success(`Commande ${selectedOrder.id} validée (Client absent). Photo transmise au client et au Panel Admin ! (Redevance FHT : 1 000 FCFA)`);
      } else {
        toast.success(`Commande ${selectedOrder.id} validée avec succès ! (Redevance solidaire de 1 000 FCFA versée & Certifié Blockchain)`);
      }
    } else {
      triggerHapticWarning();
      DeliveryOfflineManager.saveOfflineProof(proof);
      toast.warning("Mode hors-ligne : Preuve enregistrée en local. Synchro automatique au retour du réseau.");
    }

    setActiveModal(null);
    setSelectedOrder(null);
    setCapturedSignature(null);
    setClientIsAbsent(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = {
      sender: 'courier' as const,
      text: inputMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
  };

  return (
    <div className="w-full min-h-screen bg-[#030712] text-slate-100 flex flex-col">
      
      {/* Si l'utilisateur est connecté au Dashboard */}
      {authStep === 'dashboard' ? (
        <div className="relative flex-1 flex w-full min-h-screen overflow-x-hidden">
          
          {/* Bouton toggle mobile */}
          <div className="lg:hidden fixed top-4 left-4 z-50">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-3 rounded-2xl bg-[#0A1F44] border border-cyan-500/50 text-cyan-400 shadow-2xl cursor-pointer flex items-center justify-center"
              title="Menu Livreur"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Overlay sombre mobile */}
          {isMobileMenuOpen && (
            <div 
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity"
            />
          )}

          {/* Panneau latéral (Unified Drawer) */}
          <div className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#030712] border-r border-white/10 flex flex-col flex-shrink-0 transform transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? 'translate-x-0 shadow-[0_0_50px_rgba(0,229,255,0.3)]' : '-translate-x-full lg:translate-x-0'
          }`}>
            <UnifiedDeliveryDrawer
              currentStep={activeSection}
              onNavigate={(step) => {
                if (step === 'id_verification') {
                  setActiveSection('kyc');
                } else if (step === 'login' || step === 'register' || step === 'dashboard') {
                  if (step === 'dashboard') setActiveSection('missions');
                  else setAuthStep(step as any);
                } else {
                  setActiveSection(step as any);
                }
              }}
              isIdVerified={true}
              isOnline={isOnline}
              setIsOnline={setIsOnline}
              onClose={() => setIsMobileMenuOpen(false)}
              courierEmail={authEmail || undefined}
            />
          </div>

          {/* Contenu principal du dashboard livreur */}
          <div className="flex-1 w-full p-4 sm:p-8 space-y-6 overflow-y-auto pt-16 lg:pt-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Truck size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-white">Novakorax Delivery • App Terrain Sécurisée</h3>
                  <p className="text-[10px] text-slate-400 font-mono">Compte : {authEmail || 'livreur_pro_01'} • Tarifs : 1 000 - 3 000 FCFA 🟢</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end flex-wrap">
                {/* Bouton Centre de Notifications & Messages */}
                <button
                  onClick={() => setShowNotificationsModal(true)}
                  className="relative p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all cursor-pointer flex items-center gap-2"
                  title="Messages et Notifications"
                >
                  <Bell size={18} />
                  <span className="text-xs font-bold hidden sm:inline">Alertes</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={bluetoothConnected ? disconnectBluetoothPrinter : connectBluetoothPrinter}
                  className={`px-3 py-1 text-xs font-bold uppercase rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    bluetoothConnected 
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                  }`}
                  title={bluetoothConnected ? "Déconnecter l'imprimante Bluetooth" : "Connecter une imprimante thermique Bluetooth"}
                >
                  <Printer size={13} /> {bluetoothConnected ? `Prêt` : 'Bluetooth'}
                </button>

                <OfflineSyncBadge />

                <button
                  onClick={() => handleSignOut()}
                  className="px-3 py-1 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5"
                  title="Déconnexion"
                >
                  <LogOut size={13} /> <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </div>
            </div>

            <DeliveryCourierStats />
            <DeliveryAIOptimizer />
            <DeliveryAdminSyncPanel isDarkMode={isDarkMode} />

            <CourierAvailabilityToggle onToggleStatus={(online) => setIsOnline(online)} />

            {/* Contenu principal du Hub Livreur (Toujours affiché en arrière-plan) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
              <div className="space-y-4">
                <MissionsList 
                  missions={ordersList}
                  selectedMissionId={selectedMission?.id}
                  onSelectMission={(mission) => setSelectedMission(mission)}
                  onAcceptMission={handleAcceptMission}
                  onCall={(mission) => setActiveCallOrder(mission)}
                  onChat={(mission) => setActiveChatOrder(mission)}
                  onDownloadPDF={(mission) => handleExportInvoicePDF(mission)}
                  onPrintSystem={(mission) => printSystemElement(`order-print-${mission.id}`, 'receipt')}
                  onPrintBluetooth={(mission) => printBluetoothReceipt(
                    `NOVAKORAX STREETWEAR\n----------------\nRECU DE LIVRAISON SÉCURISÉ\n----------------\nCommande: ${mission.id}\nClient: ${mission.client}\nArticles: ${mission.items}\nTotal: ${mission.amount}\n----------------\nMerci (2% reversés FHT)`
                  )}
                  onVerify={(mission) => {
                    setSelectedOrder(mission);
                    setActiveSection('scanner');
                  }}
                  onNavigateMap={(address) => {
                    openNavigation(0, 0, address);
                  }}
                  bluetoothConnected={bluetoothConnected}
                />

                {/* Éléments cachés pour l'impression physique du ticket système */}
                {ordersList.map((order) => (
                  <div key={`print-${order.id}`} id={`order-print-${order.id}`} className="hidden print-receipt text-black bg-white p-4 font-mono text-[10px] leading-tight">
                    <div className="text-center font-bold text-sm mb-1">NOVAKORAX</div>
                    <div className="text-center text-[8px] mb-2 uppercase tracking-wider">Streetwear de Luxe & Solidaire</div>
                    <div className="border-t border-b border-black border-dashed py-1 my-1.5 space-y-0.5">
                      <div>CMD : {order.id}</div>
                      <div>DATE : {new Date().toLocaleString('fr-FR')}</div>
                      <div>CLIENT : {order.client}</div>
                      <div>TEL : {order.clientPhone}</div>
                    </div>
                    <div className="space-y-1 mb-2">
                      <div className="font-bold">Articles :</div>
                      <div>{order.items}</div>
                      <div className="text-[8px] italic">Redevance FHT : 1 000 FCFA</div>
                    </div>
                    <div className="border-t border-black border-dashed pt-1.5 flex justify-between font-bold text-xs">
                      <span>MONTANT TOTAL :</span>
                      <span>{order.amount}</span>
                    </div>
                  </div>
                ))}
                
                {selectedMission && selectedMission.status !== 'pending' && (
                  <div className="p-4 rounded-2xl bg-white/5 border border-[#00E5FF]/20 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">Prêt à valider : {selectedMission.id}</p>
                      <p className="text-[10px] text-slate-400">Veuillez collecter le scan et la signature client.</p>
                    </div>
                    <button
                      onClick={() => {
                        triggerHapticClick();
                        setSelectedOrder(selectedMission);
                        setActiveSection('scanner');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <QrCode size={14} /> Valider la livraison
                    </button>
                  </div>
                )}
              </div>
              
              <DeliveryMissionsMap 
                selectedOrderId={selectedMission?.id}
                selectedOrderAddress={selectedMission?.address}
                courierLocation={gpsCoords}
              />
            </div>

            {/* --- MODALES ACTIVES EN SUPERPOSITION DIRECTE (State Machine) --- */}
            {activeSection === 'scanner' && (
              <ProofOfDeliveryModal 
                isOpen={true} 
                onClose={() => setActiveSection('missions')} 
                order={selectedMission ? { id: selectedMission.id, client: selectedMission.client, amount: selectedMission.amount } : undefined}
                onSuccess={(hash) => {
                  toast.success(`Hash généré : ${hash}`);
                  setActiveSection('missions');
                  setSelectedMission(null);
                  fetchOrders();
                }}
              />
            )}

            {activeSection === 'wallet' && (
              <CourierWalletModal 
                isOpen={true} 
                onClose={() => setActiveSection('missions')} 
              />
            )}

            {activeSection === 'stats' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn animate-duration-200">
                <div className="w-full max-w-2xl rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase text-white tracking-wider">Statistiques de Livraison</h4>
                    <button onClick={() => setActiveSection('missions')} className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="p-5 max-h-[80vh] overflow-y-auto">
                    <DeliveryStatsReport />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'kyc' && (
              <CourierKycViewerModal 
                isOpen={true} 
                onClose={() => setActiveSection('missions')} 
              />
            )}

            {activeSection === 'settings' && (
              <DeliverySettingsModal 
                isOpen={true} 
                onClose={() => setActiveSection('missions')} 
              />
            )}

            {blockchainHash && (
              <DeliveryBlockchainBadge hash={blockchainHash} />
            )}

            {/* --- BAS DE PAGE DÉDIÉ : GUIDE COURSIER & CHARTE DE RESPECT --- */}
            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-black/40 border border-white/10">
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    🛵 Espace Coursier Terrain • Protocole de Sécurité & Primes
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Remise sécurisée QR/Code • Zéro tolérance litiges abusifs • Déblocage instantané séquestre.
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap justify-end">
                  <ContextualHelpDrawer 
                    spaceId="courier" 
                    variant="button" 
                    buttonLabel="Ouvrir le Guide Livreur"
                    onOpenTermsModal={() => setIsTermsOpen(true)}
                  />
                  <button
                    onClick={() => setIsTermsOpen(true)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
                  >
                    Charte Coursier & CGU
                  </button>
                  <button
                    onClick={() => { triggerHapticClick(); setShowEmergencyModal(true); }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-all cursor-pointer"
                  >
                    🚨 Bouton SOS
                  </button>
                </div>
              </div>

              <SwitchToMarketButton />
            </div>

            {/* --- RENDU DES MODALS & SUPPORTS D'INNOVATION GLOBAUX --- */}
            <DeliveryEmergencyModal 
              isOpen={showEmergencyModal} 
              onClose={() => setShowEmergencyModal(false)} 
              orderId={selectedMission?.id}
            />

            <QuickSupportAction />

          </div>
        </div>
      ) : (
        /* Vues d'authentification / onboarding avant connexion */
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 w-full">
          {authStep === 'login' && (
            <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-black/60 border border-cyan-500/30 backdrop-blur-2xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)] animate-fadeIn">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(0,229,255,0.3)]">
                  <Truck size={32} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-wider text-white">Connexion Livreur Pro</h3>
                <p className="text-xs text-slate-400">Accédez à votre espace terrain sécurisé Novakorax</p>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-white/10">
                <button
                  onClick={() => setAuthMode('password')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${authMode === 'password' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}`}
                >
                  Mot de passe
                </button>
                <button
                  onClick={() => setAuthMode('otp')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${authMode === 'otp' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}`}
                >
                  SMS / OTP Téléphone
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-mono">Adresse Mail ou Téléphone</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                    <input
                      type="text"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="livreur@novakorax.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {authMode === 'password' ? (
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400 font-mono">Mot de passe</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400 font-mono">Code OTP reçu par SMS</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="flex-1 px-4 py-3 text-center tracking-widest font-mono rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => toast.success("Nouveau code OTP envoyé par SMS !")}
                        className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-cyan-400 transition-all cursor-pointer"
                      >
                        Renvoyer
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-0"
                    />
                    Se souvenir de moi
                  </label>
                  <a href="#forgot" onClick={(e) => { e.preventDefault(); toast.info("Instructions de réinitialisation envoyées par mail."); }} className="text-cyan-400 hover:underline">Mot de passe oublié ?</a>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
                >
                  Se connecter
                </button>
              </form>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-400">
                  Pas encore de compte livreur ?{' '}
                  <button onClick={() => setAuthStep('register')} className="text-cyan-400 font-bold hover:underline cursor-pointer">
                    S'inscrire
                  </button>
                </p>
              </div>
            </div>
          )}

          {authStep === 'register' && (
            <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-black/60 border border-cyan-500/30 backdrop-blur-2xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)] animate-fadeIn">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-black uppercase tracking-wider text-white">Inscription Livreur Novakorax</h3>
                <p className="text-xs text-slate-400">Créez votre profil et rejoignez notre réseau certifié FHT</p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-mono">Nom complet</label>
                  <input
                    type="text"
                    required
                    placeholder="Chanique Mouamba"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-mono">Adresse mail (pour validation lien)</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="votre.email@domain.com"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-mono">Numéro de téléphone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+242 06 ..."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-mono">Mot de passe sécurisé</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
                >
                  S'inscrire & Recevoir le lien mail
                </button>
              </form>

              <div className="text-center pt-2">
                <button onClick={() => setAuthStep('login')} className="text-xs text-slate-400 hover:text-white cursor-pointer">
                  ← Retour à la connexion
                </button>
              </div>
            </div>
          )}

          {authStep === 'verify_email' && (
            <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-black/60 border border-cyan-500/30 backdrop-blur-2xl space-y-6 shadow-[0_0_30px_rgba(0,229,255,0.15)] text-center animate-fadeIn">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Mail size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black uppercase tracking-wider text-white">Vérification de l'e-mail</h3>
                <p className="text-xs text-slate-300">
                  Un lien d'approbation a été envoyé à <b className="text-cyan-400">{authEmail}</b>. Veuillez cliquer sur ce lien pour activer votre boîte mail, puis passez à la vérification d'identité.
                </p>
              </div>
              <button
                onClick={() => setAuthStep('id_verification')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
              >
                J'ai validé mon mail → Étape Suivante (Scan ID)
              </button>
            </div>
          )}

          {authStep === 'id_verification' && (
            <DeliveryAdvancedIdVerification
              courierEmail={authEmail}
              onVerificationSubmitted={() => setAuthStep('pending_admin')}
            />
          )}

          {authStep === 'pending_admin' && (
            <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-black/60 border border-amber-500/30 backdrop-blur-2xl space-y-6 text-center animate-fadeIn">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 animate-pulse">
                <ShieldCheck size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black uppercase tracking-wider text-white">En attente de validation Admin</h3>
                <p className="text-xs text-slate-300">
                  Votre dossier d'identité a été transmis avec succès dans la <b>Card 22 du Panel Admin</b>. Un administrateur examine vos documents. Vous recevrez l'accès aux livraisons dès validation.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <p className="text-[10px] font-mono text-slate-400">Simulation test local :</p>
                <button
                  onClick={simulateAdminValidation}
                  className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-all cursor-pointer"
                >
                  Simuler la validation Admin (Card 22)
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* POPUP CENTRE DE NOTIFICATIONS & MESSAGES */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_40px_rgba(0,229,255,0.25)] space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Bell size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase text-white tracking-wider">Centre de Notifications & Messages</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Commandes, alertes système et dispatcher</p>
                </div>
              </div>
              <button onClick={() => setShowNotificationsModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Vous avez <b>{unreadCount}</b> message(s) non lu(s)</span>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllNotificationsAsRead}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-cyan-400 hover:bg-white/10 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCheck size={14} /> Tout marquer comme lu
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className={`p-4 rounded-2xl border transition-all space-y-1 ${
                    notif.read ? 'bg-white/5 border-white/5 opacity-75' : 'bg-cyan-500/10 border-cyan-500/30 shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-white flex items-center gap-2">
                      {!notif.read && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />}
                      {notif.title}
                    </h5>
                    <span className="text-[10px] font-mono text-slate-400">{notif.time}</span>
                  </div>
                  <p className="text-xs text-slate-300">{notif.message}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowNotificationsModal(false)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* POPUP ÉTAPE 1 : VÉRIFICATION ACCÈS COLIS (QR CODE OU NUMÉRO) */}
      {activeModal === 'verify' && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-sm p-6 rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_30px_rgba(0,229,255,0.2)] space-y-5 text-center">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h4 className="text-xs font-black uppercase text-cyan-400 tracking-wider">Accès Colis • {selectedOrder.id}</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-white/10">
              <button
                onClick={() => setVerificationMode('qr')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${verificationMode === 'qr' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}`}
              >
                📱 Scanner QR Code
              </button>
              <button
                onClick={() => setVerificationMode('code')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${verificationMode === 'code' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}`}
              >
                ⌨️ Numéro de Commande
              </button>
            </div>

            {verificationMode === 'qr' ? (
              <div className="space-y-4 py-2">
                <div className="w-36 h-36 mx-auto rounded-2xl bg-white/5 border border-cyan-500/30 flex items-center justify-center text-cyan-400 relative overflow-hidden group">
                  <QrCode size={64} className="animate-pulse" />
                </div>
                <p className="text-xs text-slate-300">Scannez le QR Code du client pour accéder au colis.</p>
                <button
                  onClick={handleVerifySuccess}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
                >
                  Simuler Scan QR Réussi
                </button>
              </div>
            ) : (
              <div className="space-y-4 py-2">
                <div className="space-y-1 text-left">
                  <label className="text-[11px] text-slate-400 font-mono">Entrer la référence ({selectedOrder.id}) :</label>
                  <input
                    type="text"
                    value={inputOrderNumber}
                    onChange={(e) => setInputOrderNumber(e.target.value)}
                    placeholder="Ex: CMD-9081"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-cyan-500/40 text-sm font-mono text-white focus:outline-none focus:border-cyan-400 text-center uppercase"
                    autoFocus
                  />
                </div>
                <p className="text-[10px] text-cyan-400/80 font-mono">Astuce : Tapez <b>{selectedOrder.id}</b></p>
                <button
                  onClick={handleVerifySuccess}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
                >
                  Valider le Numéro
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* POPUP ÉTAPE 2 : SIGNATURE OU ABSENCE CLIENT */}
      {activeModal === 'signature' && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-sm space-y-3">
            <DeliverySignaturePad
              onSaveSignature={handleSignatureSaved}
              onCancel={() => setActiveModal(null)}
            />
            <button
              onClick={handleClientAbsent}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              ⚠️ Client absent sur place (Envoyer photo au serveur)
            </button>
          </div>
        </div>
      )}

      {/* POPUP ÉTAPE 3 : PHOTO DE CONFIRMATION */}
      {activeModal === 'photo' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-sm">
            <DeliveryPhotoCapture
              onCapture={handlePhotoCaptured}
              onCancel={() => setActiveModal(null)}
            />
          </div>
        </div>
      )}

      {/* POPUP APPEL CLIENT */}
      {activeCallOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-xs p-6 rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_30px_rgba(0,229,255,0.2)] text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 animate-pulse shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <Phone size={32} />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-black text-white">{activeCallOrder.client}</h4>
              <p className="text-xs font-mono text-cyan-400">{activeCallOrder.clientPhone}</p>
              <p className="text-[11px] text-slate-400 pt-2 animate-pulse">Appel sécurisé en cours...</p>
            </div>
            <div className="flex justify-center gap-4 pt-2">
              <button
                onClick={() => toast.info("Micro désactivé / activé")}
                className="p-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
                title="Couper le micro"
              >
                <Mic size={20} />
              </button>
              <button
                onClick={() => {
                  toast.success("Appel terminé.");
                  setActiveCallOrder(null);
                }}
                className="p-3 rounded-2xl bg-red-500 text-white hover:bg-red-600 transition-all cursor-pointer shadow-lg shadow-red-500/30"
                title="Raccrocher"
              >
                <PhoneOff size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP CHAT SÉCURISÉ */}
      {activeChatOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-md h-[480px] flex flex-col rounded-3xl bg-[#0A1F44] border border-cyan-500/40 shadow-[0_0_30px_rgba(0,229,255,0.2)] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-sm">
                  {activeChatOrder.client.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{activeChatOrder.client}</h4>
                  <p className="text-[10px] text-cyan-400 font-mono">Messagerie • {activeChatOrder.id}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveChatOrder(null)}
                className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex flex-col ${msg.sender === 'courier' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[9px] text-slate-400 mb-0.5 font-mono">
                    {msg.sender === 'admin' ? '🛡️ Administration' : msg.sender === 'client' ? '👤 Client' : '🟢 Vous'}
                  </span>
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                      msg.sender === 'courier'
                        ? 'bg-cyan-500 text-slate-950 font-medium rounded-br-sm'
                        : msg.sender === 'admin'
                        ? 'bg-purple-500/20 text-purple-200 border border-purple-500/40 rounded-bl-sm'
                        : 'bg-white/10 text-slate-100 rounded-bl-sm border border-white/10'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1 font-mono">{msg.time}</span>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-black/30 flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Écrire un message..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                autoFocus
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 hover:opacity-90 transition-all cursor-pointer"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale de consultation des CGU & Charte Livreur */}
      <TermsAndConductModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialRole="courier"
      />

      {/* 🛡️ PORTE DE SECOURS SÉCURISÉE ADMIN */}
      <AdminSecuredGate />

    </div>
  );
}

// =========================================================
// 🔐 COMPOSANT DE SÉCURITÉ ADMIN EXTERNE (Raccourci : Ctrl + Alt + N)
// =========================================================
function AdminSecuredGate() {
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');

  const SECURE_ADMIN_PASSWORD = 'novakorax_secure_admin_2026';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Utilisation de Ctrl + Alt + N (ou Cmd + Alt + N sur Mac) pour éviter tout conflit navigateur
      if (e.ctrlKey && e.altKey && e.code === 'KeyN') {
        e.preventDefault();
        setShowAdminPasswordModal(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAdminAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === SECURE_ADMIN_PASSWORD) {
      localStorage.setItem('novakorax_admin_unlocked', 'true');
      toast.success("🔐 Accès Admin autorisé avec succès !");
      setShowAdminPasswordModal(false);
      setAdminPasswordInput('');
      window.dispatchEvent(new CustomEvent('open_admin_panel'));
    } else {
      toast.error("❌ Mot de passe administrateur incorrect.");
    }
  };

  return (
    <>
      <div className="fixed bottom-3 right-3 z-50">
        <button
          onClick={() => setShowAdminPasswordModal(true)}
          className="px-3 py-1.5 rounded-full bg-black/60 border border-cyan-500/30 text-[10px] font-mono text-cyan-400 hover:bg-cyan-500/20 backdrop-blur-md shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
          title="Entrée de secours sécurisée Panel Admin"
        >
          🛡️ <span className="hidden sm:inline">Admin Sécurisé</span>
        </button>
      </div>

      {showAdminPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-sm p-6 rounded-3xl bg-[#0A1F44] border border-cyan-500/50 shadow-[0_0_40px_rgba(0,229,255,0.3)] space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <ShieldCheck size={18} />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider">Sécurité Admin Requise</h4>
              </div>
              <button 
                onClick={() => { setShowAdminPasswordModal(false); setAdminPasswordInput(''); }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAdminAuthSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-300 font-mono">Mot de passe Administrateur :</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
                  <input
                    type="password"
                    required
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    placeholder="Entrez le mot de passe..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-cyan-500/40 text-xs text-white focus:outline-none focus:border-cyan-400"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all cursor-pointer"
              >
                Vérifier & Ouvrir le Panel
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}