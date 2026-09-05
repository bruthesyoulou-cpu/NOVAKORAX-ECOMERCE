'use client';

import React from 'react';
import { ShoppingBag, Store, Shield, ArrowRight } from 'lucide-react';
import { triggerHapticClick } from '@/utils/haptic';

interface RegisterProfileSelectorProps {
  isDarkMode?: boolean;
  onSelectClient: () => void;
  onSelectVendor: () => void;
  onSelectCourier: () => void;
}

interface ProfileCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  accentBorderColor: string;
  bgGradient: string;
  textColor: string;
  onClick: () => void;
}

function ProfileCard({
  title,
  description,
  icon,
  accentBorderColor,
  bgGradient,
  textColor,
  onClick
}: ProfileCardProps) {
  return (
    <button
      type="button"
      onClick={() => {
        triggerHapticClick();
        onClick();
      }}
      className={`group w-full p-4.5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] text-left transition-all duration-300 flex items-center justify-between shadow-lg hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] active:scale-[0.98] ${accentBorderColor} overflow-hidden relative cursor-pointer`}
    >
      {/* Dynamic light reflection sweep effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />

      <div className="space-y-1 z-10 flex-1 pr-4">
        <h4 className={`text-xs font-black uppercase tracking-wider transition-colors ${textColor}`}>
          {title}
        </h4>
        <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
          {description}
        </p>
      </div>

      {/* 3D Glassmorphic Icon Badge */}
      <div className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center border border-white/10 shadow-inner group-hover:rotate-6 transition-transform duration-300 ${bgGradient}`}>
        <div className="absolute inset-0 bg-white/5 opacity-50 backdrop-blur-md rounded-xl" />
        {icon}
      </div>
    </button>
  );
}

export default function RegisterProfileSelector({
  isDarkMode = true,
  onSelectClient,
  onSelectVendor,
  onSelectCourier
}: RegisterProfileSelectorProps) {
  return (
    <div className="space-y-3.5 animate-fadeIn">
      <h3 className={`text-[10px] uppercase tracking-widest text-center font-black ${
        isDarkMode ? 'text-slate-400' : 'text-slate-500'
      } mb-4`}>
        Sélectionnez votre profil d&apos;accès
      </h3>

      {/* 1. CLIENT EXPRESS CARD - Lux Bag Black/Gold */}
      <ProfileCard
        title="Client Express (<30s)"
        description="Achetez instantanément sur les drops streetwear. Inclut le contrôleur holographique Réduire / Agrandir."
        textColor="text-[#00F0FF] group-hover:text-cyan-300"
        accentBorderColor="hover:border-[#00F0FF]/40 hover:shadow-[#00F0FF]/10"
        bgGradient="bg-gradient-to-br from-cyan-950/60 to-cyan-800/20"
        onClick={onSelectClient}
        icon={
          <div className="relative">
            <ShoppingBag size={20} className="text-[#00F0FF] animate-pulse" />
            <div className="absolute inset-0 bg-[#00F0FF]/20 blur-md rounded-full scale-125" />
          </div>
        }
      />

      {/* 2. DEVENIR MARCHAND CARD - Glassmorphic Shop Front */}
      <ProfileCard
        title="Devenir Marchand"
        description="Créez votre shop, gérez vos stocks en direct et propulsez votre marque sur le devant de la scène."
        textColor="text-[#FF7A00] group-hover:text-orange-300"
        accentBorderColor="hover:border-[#FF7A00]/40 hover:shadow-[#FF7A00]/10"
        bgGradient="bg-gradient-to-br from-orange-950/60 to-orange-800/20"
        onClick={onSelectVendor}
        icon={
          <div className="relative">
            <Store size={20} className="text-[#FF7A00] group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-[#FF7A00]/20 blur-md rounded-full" />
          </div>
        }
      />

      {/* 3. DEVENIR COURSIER CARD - Tech Helmet Radar */}
      <ProfileCard
        title="Devenir Coursier"
        description="Rejoignez la flotte Novakorax Delivery. Obtenez un dispatch intelligent et maximisez vos tournées."
        textColor="text-slate-300 group-hover:text-white"
        accentBorderColor="hover:border-slate-500/40 hover:shadow-slate-500/10"
        bgGradient="bg-gradient-to-br from-slate-800/60 to-slate-700/20"
        onClick={onSelectCourier}
        icon={
          <div className="relative flex items-center justify-center">
            <Shield size={20} className="text-slate-300" />
            <div className="absolute inset-0 bg-white/10 blur-md rounded-full" />
            <div className="absolute top-0 right-0 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
          </div>
        }
      />
    </div>
  );
}
