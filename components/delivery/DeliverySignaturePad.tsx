'use client';

import React, { useRef, useState } from 'react';
import { Check, RotateCcw, PenTool } from 'lucide-react';

type DeliverySignaturePadProps = {
  onSaveSignature: (signatureBase64: string) => void;
  onCancel: () => void;
};

export default function DeliverySignaturePad({ onSaveSignature, onCancel }: DeliverySignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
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
    ctx.lineWidth = 2;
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

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSigned) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveSignature(dataUrl);
  };

  return (
    <div className="p-4 rounded-2xl bg-black/80 border border-cyan-500/30 space-y-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PenTool size={16} /> Signature Digitale Client
        </h4>
        <button onClick={clearCanvas} className="text-slate-400 hover:text-white transition-colors" title="Recommencer">
          <RotateCcw size={16} />
        </button>
      </div>

      <div className="border border-white/20 rounded-xl bg-slate-950 overflow-hidden touch-none flex justify-center">
        <canvas
          ref={canvasRef}
          width={320}
          height={160}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="cursor-crosshair bg-slate-900/50"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl bg-white/5 text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={!hasSigned}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            hasSigned ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Check size={16} /> Valider la signature
        </button>
      </div>
    </div>
  );
}