'use client';

import React, { useRef, useState, useEffect } from 'react';
import { X, CheckCircle2, Loader2, PenTool, ShieldCheck } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';

type ProofOfDeliveryModalProps = {
  isOpen: boolean;
  orderId?: string;
  order?: any; // Compatibilité avec DeliveryAppHub
  onClose: () => void;
  onSuccess: (hash?: any) => void;
};

export default function ProofOfDeliveryModal({ isOpen, orderId, order, onClose, onSuccess }: ProofOfDeliveryModalProps) {
  const actualOrderId = orderId || (order?.id as string) || 'UNKNOWN';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [clientPinCode, setClientPinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Setup canvas context
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
        }
      }
    }
  }, [isOpen]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleConfirmDelivery = async () => {
    if (!clientPinCode || !hasSignature) {
      toast.error('Veuillez saisir le code PIN et recueillir la signature.');
      return;
    }

    triggerHapticClick();
    setLoading(true);

    const canvas = canvasRef.current;
    const signatureSvgData = canvas ? canvas.toDataURL('image/png') : '';

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      
      if (!user) throw new Error("Authentification requise");

      // Transaction atomique : PoD + Déblocage des fonds
      const { data, error } = await supabase.rpc('confirm_delivery_and_release_funds', {
        p_order_id: actualOrderId,
        p_user_id: user.id,
        p_signature_svg: signatureSvgData,
        p_client_token: clientPinCode
      });

      if (error) {
        toast.error(`Erreur : ${error.message}`);
        return;
      }

      toast.success('Livraison Confirmée ! Séquestre libéré. 💸', { duration: 4000 });
      onSuccess();
    } catch (err) {
      toast.error("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-neutral-900 border border-[#00E5FF]/40 rounded-3xl p-6 relative shadow-[0_0_30px_rgba(0,229,255,0.2)]">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white p-2">
          <X size={20} />
        </button>

        <h3 className="text-xl font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
          <ShieldCheck className="text-emerald-400" size={24} /> Validation PoD
        </h3>
        <p className="text-xs text-slate-400 mb-6">Saisissez le PIN client et recueillez sa signature pour libérer les fonds de la commande <strong>#{actualOrderId.split('-').pop()}</strong>.</p>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
              Code PIN Sécurisé (Client)
            </label>
            <input 
              type="text"
              maxLength={4}
              value={clientPinCode}
              onChange={(e) => setClientPinCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Ex: 4892"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-center text-2xl font-mono text-white tracking-[1em] focus:outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div>
            <div className="flex justify-between items-end mb-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <PenTool size={12} /> Signature Client
              </label>
              <button onClick={clearSignature} className="text-[10px] text-rose-400 font-bold uppercase">Effacer</button>
            </div>
            <div className="w-full h-32 bg-slate-800 rounded-xl border border-slate-600 overflow-hidden touch-none relative">
              <canvas
                ref={canvasRef}
                width={330}
                height={128}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-full cursor-crosshair"
              />
              {!hasSignature && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-slate-500 font-bold uppercase text-[10px] opacity-50">Signer ici</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <button 
          onClick={handleConfirmDelivery}
          disabled={loading || !hasSignature || clientPinCode.length < 4}
          className="w-full mt-6 py-4 bg-gradient-to-r from-emerald-500 to-[#00E5FF] text-slate-950 font-black text-xs uppercase rounded-xl flex justify-center items-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
          🔐 Valider & Débloquer Fonds
        </button>
      </div>
    </div>
  );
}
