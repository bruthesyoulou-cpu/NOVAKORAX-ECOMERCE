'use client';

import React from 'react';

type SkeletonLoaderProps = {
  variant?: 'market-card' | 'profile-card' | 'chart';
  count?: number;
};

export default function SkeletonLoader({ variant = 'market-card', count = 1 }: SkeletonLoaderProps) {
  
  // Animation shimmer néo-futuriste légère (will-change pour hardware acceleration)
  const shimmerClass = "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent before:will-change-transform";

  const renderMarketCard = (key: number) => (
    <div 
      key={key} 
      className={`p-4 rounded-3xl border border-white/5 bg-black/20 space-y-4 ${shimmerClass}`}
    >
      {/* Image du produit */}
      <div className="w-full aspect-square rounded-2xl bg-white/5" />
      
      {/* Titre et détails */}
      <div className="space-y-2">
        <div className="h-4 w-2/3 rounded-lg bg-white/5" />
        <div className="h-3 w-1/3 rounded-lg bg-white/5" />
      </div>

      {/* Prix et bouton */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="h-4 w-1/4 rounded-lg bg-white/5" />
        <div className="h-8 w-1/3 rounded-xl bg-white/5" />
      </div>
    </div>
  );

  const renderProfileCard = (key: number) => (
    <div 
      key={key} 
      className={`p-4 rounded-2xl border border-white/5 bg-black/20 flex items-center justify-between space-x-4 ${shimmerClass}`}
    >
      <div className="flex items-center space-x-3 flex-1">
        {/* Icône / Avatar */}
        <div className="w-10 h-10 rounded-xl bg-white/5 shrink-0" />
        
        {/* Titre & Description */}
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 w-1/2 rounded bg-white/5" />
          <div className="h-2.5 w-3/4 rounded bg-white/5" />
        </div>
      </div>
      
      {/* Flèche de navigation */}
      <div className="w-5 h-5 rounded-full bg-white/5 shrink-0" />
    </div>
  );

  const renderChart = (key: number) => (
    <div 
      key={key} 
      className={`p-6 rounded-3xl border border-white/5 bg-black/20 space-y-6 ${shimmerClass}`}
    >
      {/* En-tête du graphique */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded bg-white/5" />
          <div className="h-3 w-20 rounded bg-white/5" />
        </div>
        <div className="h-6 w-16 rounded-xl bg-white/5" />
      </div>

      {/* Barres du graphique */}
      <div className="flex items-end justify-between gap-2 h-40 pt-4">
        {[40, 70, 50, 90, 60, 85, 30].map((h, i) => (
          <div 
            key={i} 
            style={{ height: `${h}%` }} 
            className="flex-1 rounded-t-lg bg-white/5 transition-all duration-500" 
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      {Array.from({ length: count }).map((_, idx) => {
        if (variant === 'profile-card') return renderProfileCard(idx);
        if (variant === 'chart') return renderChart(idx);
        return renderMarketCard(idx);
      })}
    </>
  );
}
