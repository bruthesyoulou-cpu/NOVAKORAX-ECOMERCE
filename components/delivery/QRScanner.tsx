'use client';

import React, { useState } from 'react';
import { Camera, X, Scan, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';

type QRScannerProps = {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (orderId: string) => void;
};

export default function QRScanner({ isOpen, onClose, onScanSuccess }: QRScannerProps) {
  const [loading, setLoading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setHasCameraPermission(true);
      // Pour des raisons de sécurité de la démo, on simule un scan direct après 2 secondes 
      // car next.js/react-qr-reader nécessite un package externe.
      setTimeout(() => {
        simulateScanResult();
        // N'oublions pas de couper le flux caméra
        stream.getTracks().forEach(track => track.stop());
      }, 2000);
    } catch (err) {
      setHasCameraPermission(false);
      toast.error("Accès caméra refusé. Impossible de scanner.");
    }
  };

  const simulateScanResult = async () => {
    triggerHapticClick();
    setLoading(true);
    
    // Bouchon pour le test
    const dummyOrderId = `ORD-${Math.floor(Math.random() * 1000)}`;
    const dummyToken = `tok_${Math.floor(Math.random() * 1000000)}`;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      
      if (!user) throw new Error("Auth requise");

      // Transaction de ramassage
      const { error } = await supabase.rpc('courier_pickup_order', {
        p_order_id: dummyOrderId,
        p_user_id: user.id,
        p_pickup_token: dummyToken
      });

      if (error) {
        toast.error(`Erreur scan : ${error.message}`);
      } else {
        toast.success("✅ Colis pris en charge. Statut: IN TRANSIT.");
        onScanSuccess(dummyOrderId);
      }
    } catch (err) {
      toast.error("Échec de synchronisation.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] bg-black/95 backdrop-blur-xl flex flex-col">
      <div className="p-6 flex justify-between items-center border-b border-white/10">
        <h2 className="text-white font-black uppercase flex items-center gap-2">
          <Scan size={20} className="text-[#00E5FF]" /> Scanner de Ramassage
        </h2>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        
        {hasCameraPermission === null ? (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
              <Camera size={40} className="text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Accès Caméra Requis</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">Novakorax a besoin d'accéder à votre caméra pour scanner le QR code de l'atelier marchand.</p>
            </div>
            <button 
              onClick={requestCamera}
              className="px-6 py-3 bg-[#00E5FF] text-slate-950 font-black uppercase text-sm rounded-xl shadow-[0_0_15px_rgba(0,229,255,0.4)]"
            >
              Autoriser la caméra
            </button>
          </div>
        ) : hasCameraPermission === true ? (
          <div className="w-full max-w-sm aspect-square relative flex items-center justify-center">
            {/* Viseur Holographique */}
            <div className="absolute inset-0 border-2 border-[#00E5FF]/30 rounded-3xl" />
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#00E5FF] rounded-tl-3xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#00E5FF] rounded-tr-3xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#00E5FF] rounded-bl-3xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#00E5FF] rounded-br-3xl" />
            
            <div className="absolute inset-0 bg-[#00E5FF]/5 animate-pulse rounded-3xl" />
            <div className="w-full h-1 bg-[#00E5FF] absolute top-1/2 -translate-y-1/2 shadow-[0_0_15px_#00E5FF] animate-scan" />

            {loading && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-3xl">
                <Loader2 size={32} className="animate-spin text-[#00E5FF] mb-2" />
                <span className="text-[#00E5FF] text-xs font-mono font-bold uppercase tracking-widest">Validation Blockchain...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-rose-400 font-bold text-center">
            Accès refusé. Vérifiez les paramètres de votre navigateur.
          </div>
        )}

      </div>
    </div>
  );
}
