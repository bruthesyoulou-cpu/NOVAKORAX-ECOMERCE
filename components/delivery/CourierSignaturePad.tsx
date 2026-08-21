'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Check, RotateCcw, PenTool, Navigation, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLegalGeolocation } from '@/hooks/useLegalGeolocation';
import { triggerHaptic } from '@/utils/haptic';

type CourierSignaturePadProps = {
  deliveryId: string;
  qrData: string; // Recupere via le scan ou la simulation
  onSuccess: (data: any) => void;
  onCancel: () => void;
};

export default function CourierSignaturePad({ 
  deliveryId, 
  qrData, 
  onSuccess, 
  onCancel 
}: CourierSignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [loading, setLoading] = useState(false);
  const { getInstantLocation, permissionStatus } = useLegalGeolocation();
  const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Demande dynamique de la geolocalisation GPS en direct
  useEffect(() => {
    getInstantLocation()
      .then((coords) => {
        setGpsCoords({
          latitude: coords.latitude,
          longitude: coords.longitude
        });
      })
      .catch((error) => {
        console.warn("Erreur de recuperation GPS :", error);
        // Fallback sur Dakar, Senegal (coordonnees par defaut pour demo)
        setGpsCoords({ latitude: 14.6937, longitude: -17.4479 });
      });
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    triggerHaptic(15);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSigned(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSigned || !gpsCoords) return;

    setLoading(true);
    toast.loading("Verification du jeton de securite et signature...");

    // Export en base64 (format dataurl)
    const signatureBase64 = canvas.toDataURL('image/png');

    try {
      const res = await fetch('/api/delivery/verify-qr-and-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryId,
          qrData,
          gps: gpsCoords,
          signatureSvg: signatureBase64
        })
      });

      const data = await res.json();
      toast.dismiss();

      if (data.success) {
        triggerHaptic(50);
        toast.success("✅ Signature et preuve de livraison enregistrees !");
        onSuccess(data.details);
      } else {
        toast.error(data.error || "Une erreur est survenue lors de la verification.");
      }
    } catch (err: any) {
      toast.dismiss();
      console.error(err);
      toast.error("Erreur de connexion reseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 rounded-3xl bg-[#0E244E]/95 border border-[#00E5FF]/30 space-y-4 backdrop-blur-2xl shadow-2xl max-w-sm mx-auto">
      
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PenTool size={16} /> Preuve Legale Tactile
        </h4>
        <button onClick={clearCanvas} className="text-slate-400 hover:text-white transition-colors" title="Recommencer">
          <RotateCcw size={16} />
        </button>
      </div>

      <div className="border border-white/10 rounded-2xl bg-black/50 overflow-hidden touch-none flex justify-center p-1 relative">
        <canvas
          ref={canvasRef}
          width={300}
          height={150}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="cursor-crosshair bg-slate-900/40 rounded-xl"
        />
        
        {gpsCoords && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-[7px] font-mono text-slate-400 flex items-center gap-1">
            <Navigation size={8} /> GPS : {gpsCoords.latitude.toFixed(4)}, {gpsCoords.longitude.toFixed(4)}
          </span>
        )}
      </div>

      {permissionStatus === 'denied' && (
        <p className="text-[10px] text-rose-400 font-bold bg-rose-950/40 p-2 rounded-xl border border-rose-900/30 text-center animate-pulse">
          ⚠️ Accès GPS refusé ! Veuillez autoriser la géolocalisation dans les paramètres de votre navigateur pour pouvoir certifier la livraison.
        </p>
      )}

      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={onCancel}
          disabled={loading}
          className="flex-1 py-2.5 rounded-xl bg-white/5 text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all cursor-pointer"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={!hasSigned || loading || !gpsCoords}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            hasSigned && gpsCoords && !loading 
              ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          Signer & Livrer
        </button>
      </div>
    </div>
  );
}
