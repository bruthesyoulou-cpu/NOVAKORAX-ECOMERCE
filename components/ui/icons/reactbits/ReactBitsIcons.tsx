'use client';

import React from 'react';

// 🟢 Glowing Beacon / Pulse Indicator
export function PulseIndicator({ online }: { online: boolean }) {
  return (
    <div className="relative flex items-center justify-center h-4 w-4">
      <span className={`animate-ping absolute inline-flex h-3 w-3 rounded-full opacity-75 ${
        online ? 'bg-emerald-400/80 shadow-[0_0_8px_#10B981]' : 'bg-amber-400/80 shadow-[0_0_8px_#F59E0B]'
      }`} />
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
        online ? 'bg-emerald-500' : 'bg-amber-500'
      }`} />
    </div>
  );
}

// 🗺️ Animated Pin / Radar Beacon
export function RadarBeacon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className="relative flex items-center justify-center p-1 group">
      {/* Radar rings */}
      <span className="absolute h-8 w-8 rounded-full border border-cyan-500/20 animate-ping opacity-60" />
      <span className="absolute h-10 w-10 rounded-full border border-cyan-500/5 animate-pulse opacity-40 group-hover:border-cyan-400/25 transition-all" />
      <svg
        className={`${className} text-[#00E5FF] filter drop-shadow-[0_0_6px_rgba(0,229,255,0.5)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </div>
  );
}

// 📦 Camera Spotlight / Scan Laser Effect
export function ScanLaserEffect({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className="relative overflow-hidden group p-1.5 rounded-lg border border-white/5 bg-white/5">
      {/* Horizontal laser scan bar */}
      <div className="absolute left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_6px_#00E5FF] animate-[scan_2s_ease-in-out_infinite] pointer-events-none" />
      <svg
        className={`${className} text-cyan-300 transition-all duration-300 group-hover:text-white`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
      </svg>
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// 💰 Shiny Wallet / Gold Particle Chime
export function ShinyWallet({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className="relative flex items-center justify-center p-1 group">
      {/* Floating sparkles */}
      <span className="absolute -top-1 -right-0.5 h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping opacity-75" />
      <span className="absolute -bottom-1 -left-1 h-1 w-1 rounded-full bg-yellow-300 animate-ping [animation-delay:0.7s] opacity-75" />
      
      <svg
        className={`${className} text-amber-400 filter drop-shadow-[0_0_4px_rgba(245,158,11,0.5)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    </div>
  );
}

// 🛡️ Glass Shield Icon
export function GlassShieldIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className="relative flex items-center justify-center p-1 group">
      <svg
        className={`${className} text-slate-300 filter drop-shadow-[0_0_3px_rgba(255,255,255,0.25)] transition-all duration-300 group-hover:text-white`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
      <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 border border-[#030712] flex items-center justify-center text-[5px] text-white font-bold animate-pulse">✓</span>
    </div>
  );
}

// 🔄 Magnetic Arrow / Morphing Icon
export function MagneticArrow({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <div className="relative transition-transform duration-300 hover:translate-x-1 group p-1">
      <svg
        className={`${className} text-slate-400 group-hover:text-cyan-400 transition-colors duration-300`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
    </div>
  );
}
