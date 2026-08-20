'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  Fingerprint, 
  ScanFace, 
  Lock, 
  KeyRound, 
  CheckCircle2, 
  X, 
  QrCode, 
  Copy, 
  RefreshCw, 
  ShieldAlert 
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';

type MultiChannelSecurityTabProps = {
  isDarkMode: boolean;
};

export default function MultiChannelSecurityTab({ isDarkMode }: MultiChannelSecurityTabProps) {
  const { 
    profile, 
    loading, 
    enable2FA, 
    disable2FA, 
    enableWebAuthn, 
    disableWebAuthn 
  } = useUserProfile();

  // États des modales
  const [showTotpModal, setShowTotpModal] = useState(false);
  const [showWebAuthnModal, setShowWebAuthnModal] = useState(false);

  // États pour la configuration TOTP
  const [totpSecret, setTotpSecret] = useState('NX-7A00-E5FF-TOTP-SECRET-KEY');
  const [totpCode, setTotpCode] = useState('');
  const [isVerifyingTotp, setIsVerifyingTotp] = useState(false);

  // États pour l'enregistrement WebAuthn
  const [webAuthnStep, setWebAuthnStep] = useState<'idle' | 'scanning' | 'success'>('idle');

  // États de démonstration existants
  const [faceIdEnabled, setFaceIdEnabled] = useState(true);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(true);

  // Copier le secret TOTP
  const handleCopySecret = () => {
    navigator.clipboard.writeText(totpSecret);
    toast.success("Clé secrète copiée dans le presse-papier !");
  };

  // Régénérer le secret TOTP
  const handleGenerateSecret = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let newSecret = '';
    for (let i = 0; i < 24; i++) {
      if (i > 0 && i % 4 === 0) newSecret += '-';
      newSecret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setTotpSecret(`NX-${newSecret}`);
    toast.info("Nouvelle clé secrète générée.");
  };

  // Soumettre le code TOTP pour vérification
  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.length !== 6 || isNaN(Number(totpCode))) {
      toast.error("Veuillez saisir un code valide à 6 chiffres.");
      return;
    }

    setIsVerifyingTotp(true);
    // Simulation d'une vérification cryptographique (1 seconde)
    setTimeout(async () => {
      const res = await enable2FA(totpSecret);
      setIsVerifyingTotp(false);
      if (res.success) {
        setShowTotpModal(false);
        setTotpCode('');
        toast.success("Double authentification TOTP activée avec succès !");
      } else {
        toast.error("Une erreur s'est produite lors de l'activation.");
      }
    }, 1000);
  };

  // Lancer l'enregistrement biométrique WebAuthn
  const handleStartWebAuthn = () => {
    setWebAuthnStep('scanning');
    
    // Simulation du processus d'appel credentials.create() de WebAuthn (2 secondes)
    setTimeout(() => {
      setWebAuthnStep('success');
      setTimeout(async () => {
        const res = await enableWebAuthn();
        if (res.success) {
          setShowWebAuthnModal(false);
          setWebAuthnStep('idle');
          toast.success("Authentification biométrique WebAuthn liée avec succès !");
        } else {
          toast.error("La liaison WebAuthn a échoué.");
          setWebAuthnStep('idle');
        }
      }, 1200);
    }, 2500);
  };

  // Désactiver la TOTP
  const handleDisableTotp = async () => {
    if (confirm("Êtes-vous sûr de vouloir désactiver la double authentification TOTP ? Votre compte sera moins sécurisé.")) {
      const res = await disable2FA();
      if (res.success) {
        toast.success("Double authentification TOTP désactivée.");
      }
    }
  };

  // Désactiver WebAuthn
  const handleDisableWebAuthn = async () => {
    if (confirm("Désactiver l'authentification biométrique WebAuthn ?")) {
      const res = await disableWebAuthn();
      if (res.success) {
        toast.success("Authentification WebAuthn désactivée.");
      }
    }
  };

  const handleToggleDemo = (feature: string, status: boolean, setter: (val: boolean) => void) => {
    setter(!status);
    toast.success(`Sécurité "${feature}" ${!status ? 'activée' : 'désactivée'} avec succès !`);
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <ShieldCheck size={20} /> Sécurité Multi-Canal Biométrique & TOTP
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Configurez vos canaux d'authentification pour protéger vos transactions, vos coordonnées et votre profil Novakorax.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6 gap-2 text-xs font-mono text-slate-400">
            <RefreshCw size={14} className="animate-spin text-[#00E5FF]" /> Chargement des configurations de sécurité...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Double Authentification TOTP (Google Authenticator) */}
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00]">
                  <KeyRound size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold">2FA TOTP (Google / Authy)</h4>
                  <p className="text-[10px] text-slate-400">Code à 6 chiffres temporaire (2FA)</p>
                </div>
              </div>
              <button
                onClick={() => profile?.security_totp_enabled ? handleDisableTotp() : setShowTotpModal(true)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                  profile?.security_totp_enabled 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 hover:bg-[#FF7A00]/30'
                }`}
              >
                {profile?.security_totp_enabled ? 'Actif' : 'Activer'}
              </button>
            </div>

            {/* WebAuthn Biométrie (Clé FIDO2 / Empreinte) */}
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF]">
                  <Fingerprint size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold">WebAuthn Biométrie (FIDO2)</h4>
                  <p className="text-[10px] text-slate-400">Empreinte & Clés de sécurité physiques</p>
                </div>
              </div>
              <button
                onClick={() => profile?.security_webauthn_enabled ? handleDisableWebAuthn() : setShowWebAuthnModal(true)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                  profile?.security_webauthn_enabled 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 hover:bg-[#00E5FF]/30'
                }`}
              >
                {profile?.security_webauthn_enabled ? 'Actif' : 'Lier la clé'}
              </button>
            </div>

            {/* Reconnaissance Faciale (Démo) */}
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-white/5 text-slate-400">
                  <ScanFace size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-300">Reconnaissance Faciale</h4>
                  <p className="text-[10px] text-slate-500">Sécurité faciale avancée FaceID</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('Reconnaissance Faciale', faceIdEnabled, setFaceIdEnabled)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                  faceIdEnabled 
                    ? 'bg-emerald-500/10 text-emerald-500/80 border border-emerald-500/20' 
                    : 'bg-white/5 text-slate-500'
                }`}
              >
                {faceIdEnabled ? 'Actif (Démo)' : 'Inactif'}
              </button>
            </div>

            {/* Authentification Gestuelle (Démo) */}
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-white/5 text-slate-400">
                  <Lock size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-300">Pattern Gestuel</h4>
                  <p className="text-[10px] text-slate-500">Dessin de déverrouillage secret</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('Pattern Gestuel', gestureEnabled, setGestureEnabled)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all ${
                  gestureEnabled 
                    ? 'bg-emerald-500/10 text-emerald-500/80 border border-emerald-500/20' 
                    : 'bg-white/5 text-slate-500'
                }`}
              >
                {gestureEnabled ? 'Actif (Démo)' : 'Inactif'}
              </button>
            </div>

          </div>
        )}

      </div>

      {/* MODALE 2FA TOTP */}
      {showTotpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className={`relative w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 ${
            isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-slate-900 border-[#FF7A00]/40 text-white'
          }`}>
            {/* Bouton de fermeture */}
            <button 
              onClick={() => setShowTotpModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="text-center space-y-1.5">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#FF7A00]/20 flex items-center justify-center text-[#FF7A00]">
                <QrCode size={24} />
              </div>
              <h3 className="text-lg font-black uppercase tracking-wider text-[#FF7A00]">Activer la Double Authentification</h3>
              <p className="text-[11px] text-slate-400">Sécurisez votre compte en scannant le code ci-dessous.</p>
            </div>

            {/* Étape 1 : Le QR Code simulé de Novakorax */}
            <div className="p-4 rounded-2xl bg-white flex flex-col items-center justify-center space-y-3">
              {/* Joli SVG représentant un QR code stylisé de Novakorax */}
              <svg width="140" height="140" viewBox="0 0 100 100" className="text-slate-900">
                {/* 3 coins repères */}
                <rect x="5" y="5" width="25" height="25" fill="currentColor" />
                <rect x="10" y="10" width="15" height="15" fill="white" />
                <rect x="12" y="12" width="11" height="11" fill="currentColor" />

                <rect x="70" y="5" width="25" height="25" fill="currentColor" />
                <rect x="75" y="10" width="15" height="15" fill="white" />
                <rect x="77" y="12" width="11" height="11" fill="currentColor" />

                <rect x="5" y="70" width="25" height="25" fill="currentColor" />
                <rect x="10" y="75" width="15" height="15" fill="white" />
                <rect x="12" y="77" width="11" height="11" fill="currentColor" />

                {/* Motifs aléatoires de QR Code */}
                <rect x="35" y="5" width="10" height="5" fill="currentColor" />
                <rect x="50" y="15" width="15" height="10" fill="currentColor" />
                <rect x="5" y="35" width="10" height="10" fill="currentColor" />
                <rect x="20" y="45" width="25" height="5" fill="currentColor" />
                <rect x="50" y="35" width="10" height="25" fill="currentColor" />
                <rect x="35" y="70" width="15" height="10" fill="currentColor" />
                <rect x="70" y="45" width="15" height="15" fill="currentColor" />
                <rect x="80" y="70" width="15" height="10" fill="currentColor" />
                
                {/* Logo Novakorax stylisé au centre */}
                <circle cx="50" cy="50" r="10" fill="white" />
                <polygon points="46,54 50,44 54,54" fill="#FF7A00" />
              </svg>
              <span className="text-[10px] font-mono text-slate-500 font-bold">Scannez via Google Authenticator</span>
            </div>

            {/* Copie de la clé secrète */}
            <div className="space-y-1">
              <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-400">Ou saisissez la clé manuellement</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={totpSecret} 
                  className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-center outline-none select-all" 
                />
                <button 
                  onClick={handleCopySecret}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-[#00E5FF] cursor-pointer"
                  title="Copier la clé"
                >
                  <Copy size={16} />
                </button>
                <button 
                  onClick={handleGenerateSecret}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-[#FF7A00] cursor-pointer"
                  title="Régénérer"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            {/* Formulaire de validation du code à 6 chiffres */}
            <form onSubmit={handleVerifyTotp} className="space-y-4 pt-2 border-t border-white/10">
              <div className="space-y-1">
                <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-300 text-center">
                  Entrez le code de vérification à 6 chiffres
                </label>
                <input 
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-lg font-mono text-center tracking-widest text-white outline-none focus:border-[#FF7A00] transition-all"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowTotpModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  disabled={isVerifyingTotp}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isVerifyingTotp ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" />
                      <span>Vérification...</span>
                    </>
                  ) : (
                    <span>Valider & Activer</span>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODALE WEBAUTHN BIOMETRIE */}
      {showWebAuthnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className={`relative w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 text-center ${
            isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-slate-900 border-[#FF7A00]/40 text-white'
          }`}>
            <button 
              onClick={() => setShowWebAuthnModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            {webAuthnStep === 'idle' && (
              <div className="space-y-6 py-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">
                  <Fingerprint size={36} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF]">Liaison Biométrique WebAuthn</h3>
                  <p className="text-xs text-slate-300 leading-relaxed px-4">
                    Associez les capteurs biométriques natifs de votre appareil (Windows Hello, TouchID, FaceID) ou une clé de sécurité FIDO2 pour valider instantanément vos connexions de manière inviolable.
                  </p>
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowWebAuthnModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-bold transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleStartWebAuthn}
                    className="flex-1 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,229,255,0.4)] cursor-pointer"
                  >
                    Lancer la liaison
                  </button>
                </div>
              </div>
            )}

            {webAuthnStep === 'scanning' && (
              <div className="space-y-8 py-8 animate-pulse">
                <div className="relative mx-auto w-24 h-24 rounded-full bg-slate-950 border border-[#00E5FF]/30 flex items-center justify-center overflow-hidden">
                  <Fingerprint size={48} className="text-[#00E5FF]" />
                  {/* Effet laser scan */}
                  <div className="absolute inset-x-0 h-1 bg-[#00E5FF] shadow-[0_0_10px_#00E5FF] animate-[scan_1.5s_infinite_ease-in-out]" />
                </div>
                
                {/* CSS temporaire injecté pour l'animation scan */}
                <style>{`
                  @keyframes scan {
                    0% { top: 0%; }
                    50% { top: 100%; }
                    100% { top: 0%; }
                  }
                `}</style>

                <div className="space-y-2">
                  <h3 className="text-sm font-mono font-bold text-[#00E5FF]">Appel de l'authentificateur natif...</h3>
                  <p className="text-[11px] text-slate-400">
                    Veuillez poser votre doigt sur le capteur ou regarder votre caméra pour enregistrer votre signature.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 inline-flex items-center gap-2 text-[10px] text-slate-400 mx-auto">
                  <ShieldAlert size={14} className="text-amber-500" />
                  <span>En attente de la signature cryptographique</span>
                </div>
              </div>
            )}

            {webAuthnStep === 'success' && (
              <div className="space-y-6 py-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 size={36} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black uppercase tracking-wider text-emerald-400">Enregistrement Réussi !</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Votre clé publique WebAuthn a été enregistrée avec succès. La signature biométrique est active.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}