'use client';

import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

interface AdminHeaderLogoProps {
  isDarkMode?: boolean;
}

export default function AdminHeaderLogo({ isDarkMode = true }: AdminHeaderLogoProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl border backdrop-blur-xl bg-black/40 border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)] select-none">
      <div className="flex items-center gap-4">
        {/* Emblème Corbeau Néo-Futuriste Verre Dépoli & Liseré Doré */}
        <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#020617] to-[#000000] border border-[#FFD700]/50 p-2 flex items-center justify-center shadow-[0_0_20px_rgba(255,215,0,0.25)] group hover:scale-105 transition-transform duration-300">
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_8px_rgba(255,215,0,0.5)]">
            <defs>
              <linearGradient id="admin-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFD700" />
                <stop offset="50%" stopColor="#FF7A00" />
                <stop offset="100%" stopColor="#9A7B1C" />
              </linearGradient>
            </defs>
            {/* Tête géométrique du corbeau */}
            <polygon points="100,20 145,55 130,105 100,125 70,105 55,55" fill="none" stroke="url(#admin-gold-grad)" strokeWidth="4" />
            {/* Bec néo-futuriste */}
            <polygon points="100,125 125,175 100,165 75,175" fill="url(#admin-gold-grad)" opacity="0.9" />
            {/* Œil néon cyan */}
            <circle cx="85" cy="65" r="5" fill="#00E5FF" />
            <circle cx="115" cy="65" r="5" fill="#00E5FF" />
          </svg>
          {/* Badge discret de Sceau Certifié */}
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#FFD700] text-slate-950 flex items-center justify-center shadow-lg border border-black">
            <ShieldCheck size={12} />
          </div>
        </div>

        {/* Lettrage Haute Définition NOVAKORAX */}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#00E5FF] to-[#FF7A00]">
              NOVAKORAX
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40 shadow-[0_0_10px_rgba(0,229,255,0.3)]">
              OS v2.6
            </span>
          </div>
          
          {/* Badge discret : SUPER ADMIN CONTROL CENTER • MASTER HUB */}
          <div className="flex items-center gap-1.5 mt-1">
            <Sparkles size={12} className="text-[#FF7A00] animate-spin" style={{ animationDuration: '6s' }} />
            <p className="text-[10px] font-mono font-bold tracking-[0.18em] text-[#FF7A00]">
              SUPER ADMIN CONTROL CENTER • MASTER HUB
            </p>
          </div>
        </div>
      </div>

      {/* Statut de Connexion Sécurisée */}
      <div className="flex items-center gap-2 self-end sm:self-center">
        <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-ping" />
        <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#10B981] bg-[#10B981]/10 px-3 py-1 rounded-full border border-[#10B981]/30">
          Noyau Sécurisé Actif
        </span>
      </div>
    </div>
  );
}
