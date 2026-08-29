'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Camera, Video, Share2, Bot, CheckCircle, ShieldCheck, Store, Lock, Unlock, Mail, Phone } from "lucide-react";
import { uploadFileToS3 } from '@/lib/storage/s3Upload';

type VisualIdentityProps = {
  isDarkMode: boolean;
  onBack: () => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  firstName: string;
  setFirstName: (val: string) => void;
  lastName: string;
  setLastName: (val: string) => void;
  profileType: 'client' | 'vendeur';
  setProfileType: (val: 'client' | 'vendeur') => void;
  coverImage?: string | null;
  setCoverImage?: (val: string | null) => void;
  avatarImage?: string | null;
  setAvatarImage?: (val: string | null) => void;
  onUploadCover?: (file: File) => Promise<{ success: boolean; fileUrl?: string }>;
  onUploadAvatar?: (file: File) => Promise<{ success: boolean; fileUrl?: string }>;
  nickname?: string;
  setNickname?: (val: string) => void;
  signature?: string;
  setSignature?: (val: string) => void;
  statusText?: 'En ligne' | 'Occupé' | 'Hors ligne';
  setStatusText?: (val: 'En ligne' | 'Occupé' | 'Hors ligne') => void;
  coverType?: 'image' | 'video';
  setCoverType?: (val: 'image' | 'video') => void;
  avatarMode?: 'photo' | '3d';
  setAvatarMode?: (val: 'photo' | '3d') => void;
  onSave?: () => void;
};

export default function VisualIdentityCard({ 
  isDarkMode, 
  onBack, 
  phone, 
  setPhone, 
  email, 
  setEmail, 
  firstName, 
  setFirstName, 
  lastName, 
  setLastName, 
  profileType, 
  setProfileType,
  coverImage: externalCoverImage,
  setCoverImage: externalSetCoverImage,
  avatarImage: externalAvatarImage,
  setAvatarImage: externalSetAvatarImage,
  onUploadCover,
  onUploadAvatar,
  nickname: externalNickname,
  setNickname: externalSetNickname,
  signature: externalSignature,
  setSignature: externalSetSignature,
  statusText: externalStatusText,
  setStatusText: externalSetStatusText,
  coverType: externalCoverType,
  setCoverType: externalSetCoverType,
  avatarMode: externalAvatarMode,
  setAvatarMode: externalSetAvatarMode,
  onSave
}: VisualIdentityProps) {
  // État de verrouillage global (true par défaut : verrouillé)
  const [isLocked, setIsLocked] = useState<boolean>(true);

  // Fallback states
  const [localNickname, localSetNickname] = useState('Novakorax Prime');
  const [localStatusText, localSetStatusText] = useState<'En ligne' | 'Occupé' | 'Hors ligne'>('En ligne');
  const [localSignature, localSetSignature] = useState('Construire l’empire du streetwear de luxe.');
  const [localCoverType, localSetCoverType] = useState<'image' | 'video'>('image');
  const [localAvatarMode, localSetAvatarMode] = useState<'photo' | '3d'>('photo');
  const [localCoverImage, localSetCoverImage] = useState<string | null>(null);
  const [localAvatarImage, localSetAvatarImage] = useState<string | null>(null);

  // Résolution des states (externes ou locaux)
  const nickname = externalNickname !== undefined ? externalNickname : localNickname;
  const setNickname = externalSetNickname || localSetNickname;
  const statusText = externalStatusText !== undefined ? externalStatusText : localStatusText;
  const setStatusText = externalSetStatusText || localSetStatusText;
  const signature = externalSignature !== undefined ? externalSignature : localSignature;
  const setSignature = externalSetSignature || localSetSignature;
  const coverType = externalCoverType !== undefined ? externalCoverType : localCoverType;
  const setCoverType = externalSetCoverType || localSetCoverType;
  const avatarMode = externalAvatarMode !== undefined ? externalAvatarMode : localAvatarMode;
  const setAvatarMode = externalSetAvatarMode || localSetAvatarMode;

  const coverImage = externalCoverImage !== undefined ? externalCoverImage : localCoverImage;
  const setCoverImage = externalSetCoverImage || localSetCoverImage;
  const avatarImage = externalAvatarImage !== undefined ? externalAvatarImage : localAvatarImage;
  const setAvatarImage = externalSetAvatarImage || localSetAvatarImage;

  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Détection réseau en temps réel & Statut automatique
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateNetworkStatus = () => {
      if (!navigator.onLine) {
        if (setStatusText) setStatusText('Hors ligne');
        toast.error("🔌 Connexion réseau perdue. Statut mis à jour en 'Hors ligne'.");
      } else {
        if (setStatusText) setStatusText('En ligne');
        toast.success("⚡ Connexion réseau rétablie. Statut mis à jour en 'En ligne'.");
      }
    };

    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    // Initialisation
    if (!navigator.onLine) {
      if (setStatusText) setStatusText('Hors ligne');
    }

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
    };
  }, [setStatusText]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.loading("Téléversement sécurisé de la couverture...");
      const result = onUploadCover ? await onUploadCover(file) : await uploadFileToS3(file, 'covers');
      toast.dismiss();
      if (result.success && result.fileUrl) {
        setCoverImage(result.fileUrl);
        toast.success("Photo de couverture mise à jour !");
      } else {
        toast.error("Échec du téléversement de la couverture.");
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.loading("Téléversement sécurisé de l'avatar...");
      const result = onUploadAvatar ? await onUploadAvatar(file) : await uploadFileToS3(file, 'avatars');
      toast.dismiss();
      if (result.success && result.fileUrl) {
        setAvatarImage(result.fileUrl);
        toast.success("Avatar mis à jour !");
      } else {
        toast.error("Échec du téléversement de l'avatar.");
      }
    }
  };

  const handleSaveIdentity = () => {
    setIsLocked(true); // Verrouillage automatique après enregistrement
    if (onSave) {
      onSave();
    } else {
      toast.success("Identité visuelle enregistrée et synchronisée avec succès !");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Inputs fichiers cachés pour l'upload réel */}
      <input 
        type="file" 
        ref={coverInputRef} 
        onChange={handleCoverUpload} 
        accept="image/png, image/jpeg, image/webp" 
        className="hidden" 
      />
      <input 
        type="file" 
        ref={avatarInputRef} 
        onChange={handleAvatarUpload} 
        accept="image/png, image/jpeg, image/webp" 
        className="hidden" 
      />

      {/* En-tête avec le bouton retour, le titre et l'icône unique de modification / verrouillage */}
      <header className="mb-6 border-b border-orange-900/50 pb-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110 cursor-pointer"
            title="Retour au Hub Profil"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-orange-500">IDENTITÉ VISUELLE</h1>
        </div>

        {/* Bouton unique pour basculer entre mode Édition et mode Verrouillé */}
        <button
          onClick={() => {
            setIsLocked(!isLocked);
            toast.info(isLocked ? "Mode édition déverrouillé." : "Profil reverrouillé.");
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg ${
            isLocked 
              ? 'border-white/10 bg-black/40 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]' 
              : 'border-[#FF7A00] bg-[#FF7A00]/20 text-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.4)] animate-pulse'
          }`}
          title={isLocked ? "Déverrouiller pour modifier" : "Verrouiller les modifications"}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          <span>{isLocked ? "Modifier les infos" : "En mode édition"}</span>
        </button>
      </header>

      {/* Contenu de la Card Identité Visuelle */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
        isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
      }`}>
        
        {/* Sélecteur de Profil Client / Vendeur (Désactivé si verrouillé) */}
        <div className="flex items-center justify-between p-4 rounded-2xl border border-white/10 bg-black/20">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider">Mode de Profil Actif</p>
            <p className="text-[11px] text-slate-400">
              {profileType === 'client' ? 'Profil Client standard actif' : 'Profil Vendeur / Validé par Admin actif'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              disabled={isLocked}
              onClick={() => setProfileType('client')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              } ${
                profileType === 'client' ? 'bg-[#00E5FF] text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.4)]' : 'bg-white/10 text-slate-300'
              }`}
            >
              Client
            </button>
            <button
              disabled={isLocked}
              onClick={() => {
                setProfileType('vendeur');
                toast.success("Mode Vendeur activé avec succès !");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              } ${
                profileType === 'vendeur' ? 'bg-[#FF7A00] text-white shadow-[0_0_15px_rgba(255,122,0,0.4)]' : 'bg-white/10 text-slate-300'
              }`}
            >
              Vendeur (Pro)
            </button>
          </div>
        </div>

        {/* Photo de couverture dynamique */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-xs uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1.5">
              <span>Photo de Couverture / Bannière</span>
              {!isLocked && <span className="text-[10px] text-[#00E5FF] font-mono">(Modifiable)</span>}
            </label>
            <div className="flex gap-2">
              <button 
                disabled={isLocked}
                onClick={() => setCoverType('image')} 
                className={`text-[10px] px-2.5 py-1 rounded-lg border ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${coverType === 'image' ? 'border-[#00E5FF] text-[#00E5FF]' : 'border-white/10 text-slate-400'}`}
              >
                Image
              </button>
              <button 
                disabled={isLocked}
                onClick={() => setCoverType('video')} 
                className={`text-[10px] px-2.5 py-1 rounded-lg border ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${coverType === 'video' ? 'border-[#FF7A00] text-[#FF7A00]' : 'border-white/10 text-slate-400'}`}
              >
                Vidéo / Animation
              </button>
            </div>
          </div>
          
          <div 
            onClick={() => {
              if (isLocked) {
                setIsLocked(false);
                toast.info("Mode édition déverrouillé !");
              }
              setTimeout(() => coverInputRef.current?.click(), 50);
            }}
            className="relative h-40 w-full rounded-2xl overflow-hidden border border-orange-500/30 group bg-gradient-to-r from-[#0A1F44] via-[#FF7A00]/20 to-[#00E5FF]/20 flex items-center justify-center shadow-inner cursor-pointer"
          >
            {coverImage ? (
              <img src={coverImage} alt="Couverture" className="absolute inset-0 w-full h-full object-cover" />
            ) : coverType === 'image' ? (
              <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: 'url("https://img.magnific.com/premium-photo/luxurious-gold-satin-silk-fabric-with-smooth-gradient-silky-texture-draped-folds-white-background_252600-23013.jpg?semt=ais_hybrid&w=740&q=80")' }} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-mono text-[#00E5FF]">
                <Video size={18} className="mr-2 animate-bounce" /> [Aperçu Vidéo / Motion Cover Actif]
              </div>
            )}
            
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
              <Camera size={18} className="text-[#00E5FF]" />
              <span className="text-xs font-bold text-white">Changer la photo de couverture</span>
            </div>
          </div>

          {/* Badge de statut structuré tout en bas de la couverture */}
          <div className="flex justify-between items-center px-1 pt-1">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shadow-sm ${
                profileType === 'vendeur' 
                  ? 'bg-[#FF7A00]/15 text-[#FF7A00] border-[#FF7A00]/40 shadow-[0_0_10px_rgba(255,122,0,0.2)]' 
                  : 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/40 shadow-[0_0_10px_rgba(0,229,255,0.2)]'
              }`}>
                {profileType === 'vendeur' ? <Store size={12} /> : <ShieldCheck size={12} />}
                {profileType === 'vendeur' ? 'Statut : Vendeur Pro' : 'Statut : Client VIP'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">ID: #NX-9428</span>
          </div>
        </div>

        {/* Avatar & Champs principaux */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center pt-2">
          <div className="flex flex-col items-center space-y-3">
            {/* Cercle central */}
            <div 
              onClick={() => {
                if (isLocked) {
                  setIsLocked(false);
                  toast.info("Mode édition déverrouillé !");
                }
                setTimeout(() => avatarInputRef.current?.click(), 50);
              }}
              className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#00E5FF] via-[#FF7A00] to-[#0A1F44] animate-pulse shadow-[0_0_25px_rgba(0,229,255,0.5)] group cursor-pointer"
            >
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden relative">
                {avatarImage ? (
                  <img src={avatarImage} alt="Avatar" className="absolute inset-0 w-full h-full object-cover" />
                ) : avatarMode === 'photo' ? (
                  <span className="text-3xl font-black text-[#00E5FF]">BM</span>
                ) : (
                  <span className="text-2xl animate-spin">🤖</span>
                )}
                
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[10px] text-white font-bold p-1 text-center">
                  <Camera size={14} className="text-[#00E5FF] mb-0.5" /> Modifier
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                disabled={isLocked}
                onClick={() => setAvatarMode('photo')} 
                className={`text-[10px] px-2 py-1 rounded-lg border ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${avatarMode === 'photo' ? 'border-[#00E5FF] text-[#00E5FF]' : 'border-white/10 text-slate-400'}`}
              >
                Photo Standard
              </button>
              <button 
                disabled={isLocked}
                onClick={() => setAvatarMode('3d')} 
                className={`text-[10px] px-2 py-1 rounded-lg border ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${avatarMode === '3d' ? 'border-[#FF7A00] text-[#FF7A00]' : 'border-white/10 text-slate-400'}`}
              >
                Avatar 3D (KATH)
              </button>
            </div>
          </div>

          {/* Champs d'informations verrouillables liés aux props */}
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Prénom</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Nom</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
            </div>

            {/* Pseudonyme & Coordonnées (reliées au Hub) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Pseudo</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <Mail size={10} className="text-[#FF7A00]" /> <span>Email</span>
                </label>
                <input
                  type="email"
                  disabled={isLocked}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <Phone size={10} className="text-[#00E5FF]" /> <span>Téléphone</span>
                </label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
            </div>

            {/* Statut avec indicateurs de couleurs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">Statut en temps réel</label>
                <div className={`grid grid-cols-3 gap-1 bg-black/30 p-1 rounded-xl border border-white/10 ${isLocked ? 'opacity-60 pointer-events-none' : ''}`}>
                  {[
                    { label: 'En ligne', color: 'bg-emerald-400', activeBg: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' },
                    { label: 'Occupé', color: 'bg-rose-500', activeBg: 'bg-rose-500/20 border-rose-500/50 text-rose-300' },
                    { label: 'Hors ligne', color: 'bg-slate-400', activeBg: 'bg-slate-500/20 border-slate-500/50 text-slate-300' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setStatusText(s.label as any)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg text-[10px] font-semibold transition-all border border-transparent ${
                        statusText === s.label
                          ? s.activeBg + ' shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${s.color} ${statusText === s.label ? 'animate-pulse shadow-[0_0_8px_currentColor]' : ''}`} />
                      <span className="truncate">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Signature / Slogan</label>
                <input
                  type="text"
                  disabled={isLocked}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isLocked ? 'bg-black/10 border-white/5 text-slate-400 cursor-not-allowed' : 'bg-black/30 border-white/10 text-white focus:border-[#00E5FF]'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mode Social & IA KATH intégrée */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/10">
          <div className="p-4 rounded-2xl border border-white/10 bg-black/20 space-y-3">
            <div className="flex items-center space-x-2 text-[#00E5FF]">
              <Share2 size={16} />
              <h4 className="text-xs font-bold uppercase tracking-wider">Mode Social & Réseaux</h4>
            </div>
            <div className="space-y-2">
              <input type="text" disabled={isLocked} placeholder="TikTok URL (@novakorax)" className={`w-full px-3 py-1.5 rounded-lg border text-[11px] ${isLocked ? 'bg-black/10 border-white/5 text-slate-400' : 'bg-black/40 border-white/10 text-white'}`} />
              <input type="text" disabled={isLocked} placeholder="Instagram URL (@novakorax)" className={`w-full px-3 py-1.5 rounded-lg border text-[11px] ${isLocked ? 'bg-black/10 border-white/5 text-slate-400' : 'bg-black/40 border-white/10 text-white'}`} />
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 space-y-2">
            <div className="flex items-center space-x-2 text-[#00E5FF]">
              <Bot size={16} />
              <h4 className="text-xs font-bold uppercase tracking-wider">Assistant IA KATH</h4>
            </div>
            <p className="text-[11px] text-slate-300 italic">
              « Bonjour {firstName}, ton profil dégage une excellente énergie ! Essaie d'ajouter une photo de couverture avec un contraste plus sombre pour faire ressortir ton badge Vendeur Pro. »
            </p>
          </div>
        </div>

        {/* Bouton de sauvegarde (visible uniquement si déverrouillé) */}
        {!isLocked && (
          <div className="flex justify-end pt-2 animate-fadeIn">
            <button
              onClick={handleSaveIdentity}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle size={16} /> Enregistrer & Verrouiller
            </button>
          </div>
        )}

      </div>
    </div>
  );
}