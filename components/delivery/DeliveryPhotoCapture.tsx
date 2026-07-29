'use client';

import React, { useState } from 'react';
import { Camera, Check, Upload } from 'lucide-react';

type DeliveryPhotoCaptureProps = {
  onCapture: (photoBase64: string) => void;
  onCancel: () => void;
};

export default function DeliveryPhotoCapture({ onCapture, onCancel }: DeliveryPhotoCaptureProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-black/80 border border-cyan-500/30 space-y-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <Camera size={16} /> Photo de Confirmation Colis
        </h4>
      </div>

      <div className="border-2 border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center bg-slate-950/50 relative overflow-hidden min-h-[150px]">
        {preview ? (
          <img src={preview} alt="Aperçu livraison" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
        ) : (
          <label className="flex flex-col items-center cursor-pointer space-y-2">
            <div className="p-3 rounded-full bg-cyan-500/20 text-cyan-400">
              <Upload size={24} />
            </div>
            <span className="text-xs text-slate-300 font-semibold">Prendre ou importer une photo</span>
            <span className="text-[10px] text-slate-500">Formats supportés : JPG, PNG</span>
            <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl bg-white/5 text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all"
        >
          Annuler
        </button>
        <button
          onClick={() => preview && onCapture(preview)}
          disabled={!preview}
          className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            preview ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Check size={16} /> Joindre la photo
        </button>
      </div>
    </div>
  );
}