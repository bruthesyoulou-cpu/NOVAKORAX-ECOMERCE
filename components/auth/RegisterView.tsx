"use client";

import React, { useState } from "react";
import { Mail, Phone, Globe, User, ShieldCheck, ArrowRight, CornerDownLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { useRegisterFlow, RegisterMethod } from "@/hooks/useRegisterFlow";
import PasswordField from "./PasswordField";

interface RegisterViewProps {
  isDarkMode?: boolean;
  onSwitchToLogin: () => void;
}

export default function RegisterView({
  isDarkMode = true,
  onSwitchToLogin,
}: RegisterViewProps) {
  const {
    loading,
    signUpWithGoogle,
    sendPhoneSignUpOtp,
    verifyPhoneSignUpOtp,
    signUpWithEmail,
  } = useRegisterFlow();

  const [activeTab, setActiveTab] = useState<RegisterMethod>("email");

  // --- États pour l'authentification Email ---
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  // --- États pour l'authentification Téléphone ---
  const [phoneInput, setPhoneInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);

  // Soumission Inscription Google
  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await signUpWithGoogle();
  };

  // Soumission Inscription Téléphone - Étape 1 : Envoi de l'OTP
  const handlePhoneSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput) {
      toast.error("Veuillez saisir votre numéro de téléphone.");
      return;
    }
    const res = await sendPhoneSignUpOtp(phoneInput);
    if (res.success) {
      setOtpSent(true);
      if (res.simulatedOtp) {
        setSimulatedOtp(res.simulatedOtp);
      }
    }
  };

  // Soumission Inscription Téléphone - Étape 2 : Vérification du code
  const handlePhoneVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      toast.error("Veuillez entrer le code de validation.");
      return;
    }
    const res = await verifyPhoneSignUpOtp(phoneInput, otpCode);
    if (res.success) {
      toast.success("✨ Numéro de téléphone validé avec succès !");
      
      // Redirection immédiate vers la page de Connexion
      setTimeout(() => {
        onSwitchToLogin();
        toast.info("Veuillez maintenant vous connecter pour activer votre session.");
      }, 1000);
    }
  };

  // Soumission Inscription Email classique
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput || !emailInput || !passwordInput) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }

    const res = await signUpWithEmail(nameInput, emailInput, passwordInput);
    if (res.success) {
      toast.success("✨ Compte créé avec succès !");
      
      // Redirection automatique immédiate vers l'onglet de Connexion avec message informatif
      setTimeout(() => {
        onSwitchToLogin();
        toast.success("Un e-mail de confirmation vous a été envoyé. Veuillez valider votre compte puis vous connecter.", {
          duration: 6000,
        });
      }, 1000);
    }
  };

  const bgClass = isDarkMode ? "bg-[#0A1F44]/90 text-white" : "bg-white text-slate-900";
  const borderClass = isDarkMode ? "border-white/10" : "border-slate-200";

  return (
    <div className={`w-full space-y-6 max-w-md mx-auto p-6 rounded-3xl border shadow-2xl ${bgClass} ${borderClass}`}>
      {/* En-tête */}
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
          Créer un compte
        </h2>
        <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
          Rejoignez l'écosystème streetwear premium Novakorax
        </p>
      </div>

      {/* Sélecteur d'onglets (3 méthodes d'inscription) */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: "email" as RegisterMethod, label: "E-mail", icon: Mail },
          { id: "phone" as RegisterMethod, label: "SMS OTP", icon: Phone },
          { id: "google" as RegisterMethod, label: "Google", icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setOtpSent(false);
                setOtpCode("");
              }}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer touch-manipulation min-h-[48px] ${
                isSelected
                  ? "border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.2)] font-bold"
                  : isDarkMode
                  ? "border-white/5 bg-white/5 text-slate-400 hover:text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:text-black"
              }`}
            >
              <Icon size={16} className="mb-1" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenu principal de l'onglet actif */}
      <div className={`p-5 rounded-2xl border ${
        isDarkMode ? "bg-black/20 border-white/5" : "bg-slate-50/50 border-slate-100"
      }`}>
        {/* OPTION 1 : EMAIL */}
        {activeTab === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Nom d'utilisateur / Pseudo
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ex: Bruthes"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? "bg-black/30 border-white/10 text-white" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="contact@novakorax.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                    isDarkMode ? "bg-black/30 border-white/10 text-white" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
              </div>
            </div>

            {/* Champ de mot de passe sécurisé à bascule d'œil et jauge de force */}
            <PasswordField
              value={passwordInput}
              onChange={setPasswordInput}
              isDarkMode={isDarkMode}
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 mt-2 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,229,255,0.35)] cursor-pointer touch-manipulation min-h-[48px] flex items-center justify-center gap-1.5 ${
                loading ? "opacity-50 cursor-not-allowed" : "bg-[#00E5FF] hover:bg-[#00c4db]"
              }`}
            >
              <span>Créer mon compte</span>
              <ArrowRight size={14} />
            </button>
          </form>
        )}

        {/* OPTION 2 : TÉLÉPHONE (SMS OTP) */}
        {activeTab === "phone" && (
          <div className="space-y-4">
            {!otpSent ? (
              <form onSubmit={handlePhoneSendOtp} className="space-y-4">
                <div>
                  <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                    Numéro de Téléphone (avec code pays)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+221 77 123 45 67"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#00E5FF] transition-all ${
                        isDarkMode ? "bg-black/30 border-white/10 text-white" : "bg-white border-slate-300 text-slate-900"
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3.5 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,229,255,0.35)] cursor-pointer touch-manipulation min-h-[48px] flex items-center justify-center gap-1.5 ${
                    loading ? "opacity-50 cursor-not-allowed" : "bg-[#00E5FF] hover:bg-[#00c4db]"
                  }`}
                >
                  <span>Envoyer le code OTP</span>
                  <ArrowRight size={14} />
                </button>
              </form>
            ) : (
              <form onSubmit={handlePhoneVerifyOtp} className="space-y-4">
                <div className="text-center space-y-1.5">
                  <p className="text-xs text-[#00E5FF] font-mono">
                    Code de validation envoyé sur {phoneInput}
                  </p>
                  {simulatedOtp && (
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[#00E5FF] text-[10px] font-mono select-all inline-block animate-pulse">
                      Code Simulé : <span className="font-bold">{simulatedOtp}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                    Saisir le Code à 6 chiffres
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="123456"
                    className={`w-full text-center tracking-[0.7em] py-3 rounded-xl border text-lg font-bold focus:outline-none focus:border-[#00E5FF] transition-all ${
                      isDarkMode ? "bg-black/30 border-white/10 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="flex-1 py-3.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer touch-manipulation min-h-[48px]"
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`flex-[2] py-3.5 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,229,255,0.35)] cursor-pointer touch-manipulation min-h-[48px] flex items-center justify-center gap-1.5 ${
                      loading ? "opacity-50 cursor-not-allowed" : "bg-[#00E5FF] hover:bg-[#00c4db]"
                    }`}
                  >
                    <span>Valider et s'inscrire</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* OPTION 3 : GOOGLE */}
        {activeTab === "google" && (
          <form onSubmit={handleGoogleSubmit} className="space-y-4 text-center py-4">
            <p className={`text-xs leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
              Zéro mot de passe à configurer. L'adresse e-mail est directement validée et certifiée par Google Identity Services.
            </p>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl border font-bold text-xs uppercase tracking-wider transition-all cursor-pointer touch-manipulation min-h-[48px] flex items-center justify-center gap-2 ${
                isDarkMode
                  ? "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800"
              }`}
            >
              <Globe size={16} className="text-[#00E5FF]" />
              <span>S'inscrire avec Google</span>
            </button>
          </form>
        )}
      </div>

      {/* Redirection vers la page de Connexion */}
      <div className="text-center pt-2">
        <button
          onClick={onSwitchToLogin}
          className="text-xs text-[#00E5FF] hover:underline flex items-center justify-center gap-1 mx-auto touch-manipulation min-h-[44px]"
        >
          <CornerDownLeft size={13} />
          <span>Déjà membre ? Se connecter</span>
        </button>
      </div>
    </div>
  );
}
