'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Upload, X, Check, Image as ImageIcon, Film, FileText } from 'lucide-react';

type FileUploaderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (fileUrl: string, fileType: 'image' | 'video') => void;
  isDarkMode: boolean;
};

export default function FileUploaderModal({ isOpen, onClose, onSelectFile, isDarkMode }: FileUploaderModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileCategory, setFileCategory] = useState<'image' | 'video'>('image');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const isVideo = file.type.startsWith('video');
      setFileCategory(isVideo ? 'video' : 'image');
      
      // Création d'une URL locale temporaire pour la prévisualisation
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
    }
  };

  const handleConfirmUpload = () => {
    if (!previewUrl) {
      toast.error("Veuillez sélectionner un fichier à uploader.");
      return;
    }

    // Sauvegarde dans le localStorage pour synchronisation globale avec la boutique et le fil
    const existingFiles = JSON.parse(localStorage.getItem('novakorax_admin_uploaded_files') || '[]');
    const newFileEntry = {
      url: previewUrl,
      type: fileCategory,
      name: selectedFile?.name || 'Fichier média',
      date: new Date().toLocaleString()
    };
    localStorage.setItem('novakorax_admin_uploaded_files', JSON.stringify([newFileEntry, ...existingFiles]));

    onSelectFile(previewUrl, fileCategory);
    toast.success("📁 Fichier uploadé et synchronisé avec succès !");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className={`w-full max-w-xl p-6 rounded-3xl border shadow-2xl space-y-6 ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Upload className="text-[#00E5FF]" size={22} />
            <h3 className="text-base font-black uppercase tracking-wider">Gestionnaire de Fichiers Admin</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#00E5FF]/40 rounded-2xl p-8 cursor-pointer bg-black/30 hover:border-[#00E5FF] transition-all">
            <div className="flex flex-col items-center space-y-2 text-center">
              <Upload size={36} className="text-[#00E5FF] animate-bounce" />
              <p className="text-xs font-bold">Glissez votre fichier ici ou cliquez pour parcourir</p>
              <p className="text-[10px] text-slate-400">Supporte Images (PNG, JPG, WebP) et Vidéos (MP4)</p>
            </div>
            <input type="file" accept="image/*,video/*" onChange={handleFileChange} className="hidden" />
          </label>

          {previewUrl && (
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {fileCategory === 'image' ? (
                  <img src={previewUrl} alt="Aperçu" className="w-14 h-14 object-cover rounded-xl border border-white/20" />
                ) : (
                  <div className="w-14 h-14 bg-cyan-950 rounded-xl flex items-center justify-center text-[#00E5FF]">
                    <Film size={24} />
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-white truncate max-w-[220px]">{selectedFile?.name}</p>
                  <p className="text-[10px] text-cyan-400 uppercase font-mono">{fileCategory} prêt à être injecté</p>
                </div>
              </div>
              <button
                onClick={handleConfirmUpload}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:opacity-90"
              >
                <Check size={16} /> Utiliser
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}