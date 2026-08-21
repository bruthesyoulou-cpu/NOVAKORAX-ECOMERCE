'use client';

import { useState, useEffect } from 'react';
import { X, RefreshCw, Clock, ShieldCheck, Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type DeliveryQRCodeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  clientId: string;
};

export default function DeliveryQRCodeModal({ 
  isOpen, 
  onClose, 
  orderId, 
  clientId 
}: DeliveryQRCodeModalProps) {
  const [qrString, setQrString] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(300); // 5 minutes
  const [loading, setLoading] = useState<boolean>(false);

  const generateToken = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/delivery/generate-qr-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, clientId })
      });
      const data = await res.json();
      if (data.success) {
        setQrString(data.qrString);
        setTimeLeft(300); // Reset timer
      } else {
        toast.error("Impossible de generer le code de securite.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur de connexion reseau.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && orderId && clientId) {
      generateToken();
    }
  }, [isOpen, orderId, clientId]);

  // Horloge du minuteur
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOpen && timeLeft > 0 && qrString) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && qrString) {
      toast.warning("Votre jeton de livraison a expire. Regeneration automatique...");
      generateToken();
    }
    return () => clearInterval(interval);
  }, [isOpen, timeLeft, qrString]);

  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-sm rounded-3xl border border-[#00E5FF]/30 bg-[#0E244E] text-white shadow-[0_0_50px_rgba(0,229,255,0.25)] p-6 z-10 text-center space-y-6 animate-scaleIn">
        
        {/* Fermer */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="space-y-1.5">
          <h3 className="text-base font-black uppercase tracking-wider text-white">Preuve de Reception</h3>
          <p className="text-xxs text-slate-400">Presentez ce QR code securise au livreur a son arrivee.</p>
        </div>

        {/* QR Code Canvas */}
        <div className="flex justify-center py-2">
          <div className="p-4 rounded-2xl bg-white border-2 border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.1)] relative">
            {loading ? (
              <div className="w-[180px] h-[180px] flex items-center justify-center bg-slate-900/5 rounded-xl">
                <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin" />
              </div>
            ) : qrString ? (
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrString)}`}
                alt="QR Code de livraison"
                className="w-[180px] h-[180px] block"
              />
            ) : (
              <div className="w-[180px] h-[180px] flex items-center justify-center text-slate-400 text-xxs font-mono">
                Code indisponible
              </div>
            )}
          </div>
        </div>

        {/* Minuteur & Refresh */}
        <div className="flex items-center justify-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-[#00E5FF]">
            <Clock size={14} />
            <span>Validite : <b>{formatTime(timeLeft)}</b></span>
          </div>
          <button 
            onClick={generateToken}
            disabled={loading}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer transition-all"
            title="Generer un nouveau code"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Securite info */}
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xxs text-emerald-400 text-left space-y-1">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
            <ShieldCheck size={14} />
            <span>Securite HMAC Active</span>
          </div>
          <p className="text-slate-300 font-medium leading-relaxed">
            Ce jeton dynamique verifie l’identite de la commande et du destinataire. La transaction est securisee et scellee sur la plateforme.
          </p>
        </div>

      </div>
    </div>
  );
}
