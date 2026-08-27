'use client';

import React from 'react';
import { Mail, Phone, Globe, Fingerprint, Grid } from 'lucide-react';
import { AuthChannel } from '@/hooks/useMultiAuth';

interface AuthMethodSelectorProps {
  activeChannel: AuthChannel;
  setActiveChannel: (channel: AuthChannel) => void;
  onClearInputs: () => void;
}

export default function AuthMethodSelector({
  activeChannel,
  setActiveChannel,
  onClearInputs
}: AuthMethodSelectorProps) {
  
  const methods = [
    {
      id: 'classic' as AuthChannel,
      label: 'Email',
      icon: Mail,
      glowColor: 'group-hover:shadow-[0_0_15px_rgba(212,175,55,0.4)]', // Or Solaire glow
      iconClass: 'group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 text-[#D4AF37]'
    },
    {
      id: 'sms' as AuthChannel,
      label: 'SMS',
      icon: Phone,
      glowColor: 'group-hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]', // Vert Émeraude glow
      iconClass: 'group-hover:scale-110 animate-pulse transition-all duration-300 text-[#10B981]'
    },
    {
      id: 'social' as AuthChannel,
      label: 'OAuth',
      icon: Globe,
      glowColor: 'group-hover:shadow-[0_0_15px_rgba(157,0,255,0.4)]', // Pourpre Impérial glow
      iconClass: 'group-hover:rotate-45 transition-all duration-500 text-[#9D00FF]'
    },
    {
      id: 'biometric' as AuthChannel,
      label: 'Passkey',
      icon: Fingerprint,
      glowColor: 'group-hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]', // Cyan Néo-Futuriste glow
      iconClass: 'group-hover:scale-125 transition-all duration-300 text-[#00F0FF]'
    },
    {
      id: 'pin' as AuthChannel,
      label: 'Code PIN',
      icon: Grid,
      glowColor: 'group-hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]', // Bronze Ambré glow
      iconClass: 'group-hover:rotate-12 transition-all duration-300 text-[#F59E0B]'
    }
  ];

  return (
    <div className="grid grid-cols-5 gap-2 w-full">
      {methods.map((method) => {
        const Icon = method.icon;
        const isSelected = activeChannel === method.id;

        return (
          <button
            key={method.id}
            type="button"
            onClick={() => {
              setActiveChannel(method.id);
              onClearInputs();
            }}
            className={`group relative flex flex-col items-center justify-center p-2 rounded-2xl border text-[9px] sm:text-[10px] font-black tracking-wider uppercase transition-all duration-300 active:scale-95 cursor-pointer min-h-[62px] overflow-hidden ${
              isSelected
                ? 'border-[#00F0FF] bg-[#00F0FF]/10 text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.3)]'
                : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/20 hover:bg-white/10 hover:text-white'
            } ${method.glowColor}`}
          >
            {/* Spotlight overlay effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
            
            {/* Magnetic/Floating Icon Container */}
            <div className="relative z-10 flex items-center justify-center p-1 rounded-lg bg-black/20 mb-1 border border-white/5 group-hover:border-white/10 group-hover:bg-black/40 transition-all duration-300">
              <Icon size={16} className={method.iconClass} />
            </div>
            
            <span className="relative z-10 truncate w-full text-center font-bold text-[8px] sm:text-[9px]">
              {method.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
