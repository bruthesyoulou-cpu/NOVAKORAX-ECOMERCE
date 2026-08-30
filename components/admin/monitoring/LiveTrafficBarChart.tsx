'use client';

import React, { useState } from 'react';
import { BarChart3, Radio, Sparkles } from 'lucide-react';

export interface TrafficHourlyPoint {
  hourLabel: string;
  volume: number; // percentage (0-100) or count
  amountFcfa?: number;
  transactionsCount?: number;
}

interface LiveTrafficBarChartProps {
  data?: TrafficHourlyPoint[];
  isDarkMode?: boolean;
}

const DEFAULT_HOURLY_DATA: TrafficHourlyPoint[] = [
  { hourLabel: '00:00', volume: 35, transactionsCount: 42, amountFcfa: 380000 },
  { hourLabel: '02:00', volume: 20, transactionsCount: 18, amountFcfa: 160000 },
  { hourLabel: '04:00', volume: 15, transactionsCount: 12, amountFcfa: 95000 },
  { hourLabel: '06:00', volume: 45, transactionsCount: 65, amountFcfa: 520000 },
  { hourLabel: '08:00', volume: 75, transactionsCount: 140, amountFcfa: 1150000 },
  { hourLabel: '10:00', volume: 90, transactionsCount: 195, amountFcfa: 1680000 },
  { hourLabel: '12:00', volume: 85, transactionsCount: 180, amountFcfa: 1490000 },
  { hourLabel: '14:00', volume: 70, transactionsCount: 135, amountFcfa: 980000 },
  { hourLabel: '16:00', volume: 80, transactionsCount: 160, amountFcfa: 1320000 },
  { hourLabel: '18:00', volume: 100, transactionsCount: 245, amountFcfa: 2150000 }, // Peak
  { hourLabel: '20:00', volume: 92, transactionsCount: 210, amountFcfa: 1840000 },
  { hourLabel: '22:00', volume: 60, transactionsCount: 110, amountFcfa: 870000 }
];

export default function LiveTrafficBarChart({
  data = DEFAULT_HOURLY_DATA,
  isDarkMode = true
}: LiveTrafficBarChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<TrafficHourlyPoint | null>(null);

  const chartData = data && data.length === 12 ? data : DEFAULT_HOURLY_DATA;

  return (
    <div className={`p-6 rounded-3xl border space-y-4 flex flex-col justify-between backdrop-blur-xl shadow-lg transition-all ${
      isDarkMode 
        ? 'bg-black/40 border-white/10 text-white' 
        : 'bg-white/90 border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête du Graphique avec Badge Live Connecté */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30">
            <BarChart3 size={18} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              Flux des Requêtes & Transactions (24H)
            </h4>
            <p className="text-[10px] text-slate-400">Distribution horaire des paiements Wave & Orange Money</p>
          </div>
        </div>

        {/* Badge Live Connecté */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>🟢 Live Connecté</span>
        </div>
      </div>

      {/* Info-Bulle Dynamique au Survol */}
      <div className="min-h-[28px] flex items-center justify-between text-xs font-mono px-2 py-1 rounded-xl bg-white/[0.03] border border-white/5">
        {hoveredPoint ? (
          <div className="flex items-center justify-between w-full text-[11px]">
            <span className="text-[#00E5FF] font-bold">Tranche : {hoveredPoint.hourLabel}</span>
            <span className="text-white font-bold">{hoveredPoint.transactionsCount} txs</span>
            <span className="text-amber-400 font-bold">{hoveredPoint.amountFcfa?.toLocaleString()} FCFA</span>
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 italic flex items-center gap-1.5">
            <Sparkles size={12} className="text-[#00E5FF]" /> Survolez une barre horaire pour inspecter le volume précis
          </span>
        )}
      </div>

      {/* Rendu des 12 Barres de Volume avec Dégradé Néo-Futuriste */}
      <div className="h-52 w-full flex items-end gap-2.5 pt-4 pb-2 px-2 border-b border-white/10 relative">
        {/* Lignes de repère d'arrière-plan */}
        <div className="absolute inset-x-2 top-4 border-b border-white/5 border-dashed pointer-events-none" />
        <div className="absolute inset-x-2 top-1/2 border-b border-white/5 border-dashed pointer-events-none" />

        {chartData.map((point, index) => {
          const heightPercent = Math.max(12, Math.min(100, point.volume));
          const isPeak = point.volume >= 98;

          return (
            <div
              key={index}
              onMouseEnter={() => setHoveredPoint(point)}
              onMouseLeave={() => setHoveredPoint(null)}
              className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
            >
              {/* Barre Interactive Néo-Cyan */}
              <div 
                className={`w-full rounded-t-xl transition-all duration-300 transform group-hover:scale-y-105 group-hover:brightness-125 relative ${
                  isPeak 
                    ? 'bg-gradient-to-t from-[#00E5FF]/40 via-[#00E5FF] to-white shadow-[0_0_20px_rgba(0,229,255,0.6)]'
                    : 'bg-gradient-to-t from-cyan-500/30 via-cyan-400/70 to-cyan-300 opacity-80 group-hover:opacity-100 shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                }`}
                style={{ height: `${heightPercent}%` }}
              >
                {/* Lueur supérieure */}
                <div className="absolute top-0 inset-x-0 h-1 bg-white/80 rounded-t-xl" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Labels des 12 Tranches Horaires */}
      <div className="grid grid-cols-12 text-[10px] text-slate-400 font-mono text-center gap-1">
        {chartData.map((point, idx) => (
          <span 
            key={idx} 
            className={`truncate ${idx % 2 === 0 ? 'text-slate-300 font-bold' : 'text-slate-500'}`}
          >
            {point.hourLabel.replace(':00', 'h')}
          </span>
        ))}
      </div>

    </div>
  );
}
