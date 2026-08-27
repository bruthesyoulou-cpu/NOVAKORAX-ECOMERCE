'use client';

import React from 'react';
import { ShoppingBag, Heart, Compass, Radio } from 'lucide-react';

interface FeatureCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentClass: string;
  glowColor: string;
  borderHoverColor: string;
}

function FeatureCard({ title, subtitle, icon, accentClass, glowColor, borderHoverColor }: FeatureCardProps) {
  return (
    <div className={`group relative p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 ${borderHoverColor} backdrop-blur-xl flex flex-col items-center lg:items-start text-center lg:text-left transition-all duration-500 transform hover:-translate-y-1.5 hover:scale-[1.03] shadow-lg cursor-pointer overflow-hidden ${glowColor}`}>
      
      {/* 3D Reflection overlay glassmorphism effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
      
      {/* Glass Orb Icon Wrapper */}
      <div className={`relative z-10 p-2.5 rounded-xl bg-black/40 border border-white/5 group-hover:border-white/20 mb-3 flex items-center justify-center transition-all duration-300 ${accentClass}`}>
        {icon}
      </div>

      <h4 className="relative z-10 text-xs font-black uppercase text-white tracking-wider group-hover:text-[#00F0FF] transition-colors">
        {title}
      </h4>
      <p className="relative z-10 text-[9px] font-mono text-slate-400 mt-0.5">
        {subtitle}
      </p>
    </div>
  );
}

export default function AuthHub() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-lg mx-auto lg:mx-0 pt-2 select-none">
      
      {/* 1. Market Drops Card - Collector Box Obsidian & Gold */}
      <FeatureCard
        title="Market Drops"
        subtitle="Authenticité 100%"
        accentClass="shadow-[0_0_15px_rgba(212,175,55,0.2)]"
        glowColor="hover:shadow-[0_10px_30px_rgba(212,175,55,0.15)]"
        borderHoverColor="hover:border-[#D4AF37]/50"
        icon={
          <div className="relative">
            <ShoppingBag size={20} className="text-[#D4AF37] animate-pulse" />
            <div className="absolute inset-0 bg-[#D4AF37]/10 blur-sm rounded-full scale-125" />
          </div>
        }
      />

      {/* 2. Fondation HT Card - Glass Heart Émeraude/Or */}
      <FeatureCard
        title="Fondation HT"
        subtitle="Micro-dons & Karma"
        accentClass="shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        glowColor="hover:shadow-[0_10px_30px_rgba(16,185,129,0.15)]"
        borderHoverColor="hover:border-[#10B981]/50"
        icon={
          <div className="relative flex items-center justify-center">
            <Heart size={20} className="text-[#10B981]" />
            <div className="absolute inset-0 bg-[#10B981]/25 blur-md rounded-full" />
            <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-[#D4AF37] rounded-full animate-ping" />
          </div>
        }
      />

      {/* 3. Fast Delivery Card - Radar Beacon Neon Cyan */}
      <div className="col-span-2 sm:col-span-1 w-full">
        <FeatureCard
          title="Fast Delivery"
          subtitle="Dispatch Intelligent"
          accentClass="shadow-[0_0_15px_rgba(0,240,255,0.2)]"
          glowColor="hover:shadow-[0_10px_30px_rgba(0,240,255,0.15)]"
          borderHoverColor="hover:border-[#00F0FF]/50"
          icon={
            <div className="relative">
              <Compass size={20} className="text-[#00F0FF] animate-spin" style={{ animationDuration: '6s' }} />
              <Radio size={10} className="absolute inset-0 m-auto text-[#00F0FF] animate-ping" />
            </div>
          }
        />
      </div>

    </div>
  );
}
