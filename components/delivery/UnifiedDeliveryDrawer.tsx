'use client';

import React, { useState, useEffect } from 'react';
import { X, LogOut, Settings, BarChart3, ToggleLeft, ToggleRight, CheckCircle, ShieldAlert } from 'lucide-react';
import { useAuthSignOut } from '@/hooks/useAuthSignOut';
import { triggerHapticClick } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';
import {
  PulseIndicator,
  RadarBeacon,
  ScanLaserEffect,
  ShinyWallet,
  GlassShieldIcon,
  MagneticArrow
} from '../ui/icons/reactbits/ReactBitsIcons';

type UnifiedDeliveryDrawerProps = {
  currentStep: string;
  onNavigate: (step: string) => void;
  isIdVerified: boolean;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  onClose: () => void;
  courierEmail?: string;
};

export default function UnifiedDeliveryDrawer({
  currentStep,
  onNavigate,
  isIdVerified,
  isOnline,
  setIsOnline,
  onClose,
  courierEmail = 'livreur_pro_01'
}: UnifiedDeliveryDrawerProps) {
  const { handleSignOut } = useAuthSignOut();
  const [balance, setBalance] = useState(0);
  const [koraxScore, setKoraxScore] = useState(120);

  // Détection du glissement (Swipe) pour fermer le tiroir sur mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from('couriers')
          .select('balance')
          .eq('profile_id', user.id)
          .single();
        if (data) {
          setBalance(Number(data.balance || 0));
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('korax_score')
          .eq('id', user.id)
          .single();
        if (profile) {
          setKoraxScore(profile.korax_score || 120);
        }
      } catch (err) {
        console.error("Error fetching drawer stats:", err);
      }
    }
    fetchStats();
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    // Si glissement vers la gauche de plus de 50px
    if (distance > 50) {
      triggerHapticClick();
      onClose();
    }
  };

  const handleNavigation = (step: string) => {
    triggerHapticClick();
    onNavigate(step);
    onClose();
  };

  const handleToggleOnline = () => {
    triggerHapticClick();
    setIsOnline(!isOnline);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="w-full h-full bg-[#030712]/95 border-r border-white/10 backdrop-blur-xl flex flex-col justify-between p-6 overflow-y-auto select-none"
    >
      <div className="space-y-6">
        {/* EN-TÊTE : Profil, Badge & Disponibilité */}
        <div className="border-b border-white/10 pb-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-[1.5px] shadow-[0_0_15px_rgba(0,229,255,0.15)]">
                <div className="h-full w-full rounded-[14px] bg-[#0A1F44] flex items-center justify-center font-black text-cyan-400">
                  {courierEmail.slice(0, 2).toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1">
                  <PulseIndicator online={isOnline} />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-black uppercase text-white truncate max-w-[120px]">
                    {courierEmail.split('@')[0]}
                  </h4>
                  {isIdVerified ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-0.5 font-bold">
                      PRO
                    </span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold">
                      A VALIDER
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 font-mono">Korax Score : {koraxScore} pts</p>
              </div>
            </div>

            {/* Bouton Fermer (Mobile uniquement) */}
            <button
              onClick={() => { triggerHapticClick(); onClose(); }}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Bouton large Toggle de disponibilité (Hauteur min. 48px pour l'ergonomie mobile) */}
          <button
            onClick={handleToggleOnline}
            className={`w-full min-h-[48px] rounded-2xl border p-3 flex items-center justify-between transition-all cursor-pointer ${
              isOnline
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
              <PulseIndicator online={isOnline} />
              {isOnline ? 'Livreur en ligne' : 'Livreur hors-ligne'}
            </span>
            {isOnline ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
          </button>
        </div>

        {/* SECTION OPÉRATIONS */}
        <div className="space-y-2">
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block px-2">Opérations Terrain</span>
          
          <button
            onClick={() => handleNavigation('missions')}
            className={`w-full min-h-[48px] flex items-center gap-3.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              currentStep === 'missions'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <RadarBeacon className="h-5 w-5" />
            <span>🗺️ Tournées & Missions</span>
          </button>

          <button
            onClick={() => handleNavigation('scanner')}
            className={`w-full min-h-[48px] flex items-center gap-3.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              currentStep === 'scanner'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <ScanLaserEffect className="h-5 w-5" />
            <span>📦 Scanner Colis / Preuves</span>
          </button>
        </div>

        {/* SECTION PORTEFEUILLE */}
        <div className="space-y-2">
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block px-2">Finances & Impact</span>
          
          <button
            onClick={() => handleNavigation('wallet')}
            className={`w-full min-h-[48px] flex items-center justify-between p-3 rounded-xl border text-xs transition-all cursor-pointer text-left ${
              currentStep === 'wallet'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3.5 font-bold text-slate-300">
              <ShinyWallet className="h-5 w-5" />
              <span>💰 Mon Portefeuille</span>
            </div>
            <span className="font-mono font-black text-emerald-400">{balance.toLocaleString()} F</span>
          </button>

          <button
            onClick={() => handleNavigation('stats')}
            className={`w-full min-h-[48px] flex items-center gap-3.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              currentStep === 'stats'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <BarChart3 size={20} className="text-[#00E5FF]" />
            <span>📊 Statistiques de livraison</span>
          </button>
        </div>

        {/* SECTION COMPTE & SÉCURITÉ */}
        <div className="space-y-2">
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block px-2">Compte & Sécurité</span>
          
          <button
            onClick={() => handleNavigation('id_verification')}
            className={`w-full min-h-[48px] flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              currentStep === 'id_verification'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <GlassShieldIcon className="h-5 w-5" />
              <span>🛡️ Documents & KYC</span>
            </div>
            {isIdVerified ? (
              <CheckCircle size={14} className="text-emerald-400" />
            ) : (
              <ShieldAlert size={14} className="text-amber-400" />
            )}
          </button>

          <button
            onClick={() => handleNavigation('settings')}
            className={`w-full min-h-[48px] flex items-center gap-3.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              currentStep === 'settings'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            <Settings size={20} className="text-slate-400" />
            <span>⚙️ Paramètres</span>
          </button>
        </div>
      </div>

      {/* PIED DE TIROIR : Bascule d'espace & Déconnexion */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <button
          onClick={() => {
            triggerHapticClick();
            // Rediriger vers l'espace boutique/market
            window.location.href = '/';
          }}
          className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black uppercase flex items-center justify-center gap-2 hover:bg-cyan-500/20 transition-all cursor-pointer"
        >
          <MagneticArrow className="h-5 w-5" />
          Retour Boutique
        </button>

        <button
          onClick={() => {
            triggerHapticClick();
            onClose();
            handleSignOut();
          }}
          className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <LogOut size={14} /> Déconnexion
        </button>
      </div>
    </div>
  );
}
