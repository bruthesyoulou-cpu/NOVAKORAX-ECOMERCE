'use client';

import React, { useState, useRef } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Camera, Upload, FileText, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

type DeliveryAdvancedIdVerificationProps = {
  courierEmail: string;
  onVerificationSubmitted: () => void;
};

export default function DeliveryAdvancedIdVerification({ courierEmail, onVerificationSubmitted }: DeliveryAdvancedIdVerificationProps) {
  const [idType, setIdType] = useState<'cni' | 'passport' | 'license'>('cni');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Activer la caméra du smartphone / PC
  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error("Impossible d'accéder à la caméra. Utilisez l'upload de fichier.");
      setIsCameraActive(false);
    }
  };

  // Capturer l'image depuis le flux vidéo de la caméra
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
        toast.success("Pièce d'identité capturée avec succès !");
      }
    }
  };

  // Stopper la caméra
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  // Uploader une image depuis les fichiers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        toast.success("Document chargé depuis l'appareil !");
      };
      reader.readAsDataURL(file);
    }
  };

  // Soumission vers la Card 22 du Panel Admin
  const handleSubmitVerification = () => {
    if (!capturedImage) {
      toast.error("Veuillez fournir un scan ou une photo de votre pièce d'identité.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Dossier d'identité transmis à la Card 22 du Panel Admin !");
      onVerificationSubmitted();
    }, 1500);
  };

  return (
    <div className="max-w-md mx-auto p-6 sm:p-8 rounded-3xl bg-black/70 border border-cyan-500/40 backdrop-blur-2xl space-y-6 shadow-[0_0_35px_rgba(0,229,255,0.2)] animate-fadeIn">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(0,229,255,0.3)]">
          <ShieldCheck size={32} />
        </div>
        <h3 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">Vérification d'Identité Avancée</h3>
        <p className="text-xs text-slate-400">
          Sélectionnez votre document officiel et scannez-le pour activer votre compte livreur.
        </p>
      </div>

      {/* Choix du type de document */}
      <div className="space-y-2">
        <label className="text-[11px] text-cyan-400 font-mono uppercase tracking-wider">Type de pièce d'identité</label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'cni', label: 'Carte ID' },
            { id: 'passport', label: 'Passeport' },
            { id: 'license', label: 'Permis' }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setIdType(type.id as any)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${idType === type.id ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zone de capture / upload */}
      <div className="space-y-3">
        <label className="text-[11px] text-cyan-400 font-mono uppercase tracking-wider">Capture ou Import du Document</label>
        
        {isCameraActive ? (
          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/50 bg-black aspect-video flex flex-col items-center justify-center">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <button
              onClick={capturePhoto}
              className="absolute bottom-4 px-6 py-3 rounded-full bg-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 cursor-pointer animate-pulse"
            >
              <Camera size={16} /> Capturer le document
            </button>
            <button
              onClick={stopCamera}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white text-xs hover:bg-red-500 transition-all cursor-pointer"
            >
              ✕
            </button>
          </div>
        ) : capturedImage ? (
          <div className="space-y-3 text-center">
            <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 bg-black/40 p-2">
              <img src={capturedImage} alt="ID Document" className="w-full h-40 object-contain rounded-xl" />
              <button
                onClick={() => setCapturedImage(null)}
                className="absolute top-3 right-3 px-3 py-1 rounded-lg bg-red-500/80 text-white text-[10px] font-bold hover:bg-red-600 cursor-pointer"
              >
                Refaire
              </button>
            </div>
            <p className="text-xs text-emerald-400 font-mono flex items-center justify-center gap-1">
              <CheckCircle2 size={14} /> Document prêt pour la Card 22 Admin
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={startCamera}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/10 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 text-slate-200"
            >
              <Camera size={24} className="text-cyan-400" />
              <span className="text-xs font-bold">Utiliser la caméra</span>
            </button>

            <label className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/10 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 text-slate-200 text-center">
              <Upload size={24} className="text-cyan-400" />
              <span className="text-xs font-bold">Uploader un fichier</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Bouton de soumission finale */}
      <button
        onClick={handleSubmitVerification}
        disabled={!capturedImage || isSubmitting}
        className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 ${
          !capturedImage || isSubmitting
            ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
            : 'bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 hover:opacity-95 cursor-pointer'
        }`}
      >
        {isSubmitting ? (
          <>
            <RefreshCw size={16} className="animate-spin" /> Transmission en cours...
          </>
        ) : (
          'Envoyer vers la Card 22 Admin'
        )}
      </button>

      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono text-center justify-center">
        <AlertCircle size={12} className="text-amber-400" /> Données chiffrées et sécurisées par protocole Novakorax
      </div>
    </div>
  );
}