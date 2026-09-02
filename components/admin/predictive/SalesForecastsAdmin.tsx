'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { TrendingUp, Package, Activity, ArrowRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function SalesForecastsAdmin() {
  const [forecasts, setForecasts] = useState<any[]>([]);

  useEffect(() => {
    fetchForecasts();
  }, []);

  const fetchForecasts = async () => {
    try {
      // Requête réelle
      const { data, error } = await supabase
        .from('ai_sales_forecasts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setForecasts(data);
      }
    } catch (err) {}
  };

  const renderTrend = (trend: string) => {
    switch (trend) {
      case 'up': return <span className="flex items-center gap-1 text-emerald-400"><ArrowUpRight size={14}/> En hausse ↗</span>;
      case 'down': return <span className="flex items-center gap-1 text-rose-400"><ArrowDownRight size={14}/> En baisse ↘</span>;
      default: return <span className="flex items-center gap-1 text-slate-400"><ArrowRight size={14}/> Stable →</span>;
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-6 bg-black/40 p-4 rounded-2xl border border-white/10 text-cyan-400">
        <div className="p-3 bg-cyan-500/20 rounded-xl">
          <TrendingUp size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">Prédictions Ventes & Stocks</h3>
          <p className="text-xs text-slate-400">Analyses d'IA basées sur les modèles Gemini & Groq.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {forecasts.map(f => (
          <div key={f.id} className="p-5 bg-black/50 border border-white/10 rounded-2xl space-y-4 relative overflow-hidden">
            <div className="flex justify-between items-start mb-2">
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                PRODUIT ID: {f.product_id ? f.product_id.substring(0,8) : 'GENERIC'}
              </span>
              <span className="text-[10px] font-bold text-white bg-white/10 px-2 py-1 rounded">Confiance: {f.confidence_score}%</span>
            </div>
            
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tendance d'achat</p>
              <div className="text-sm font-black">{renderTrend(f.trend_direction)}</div>
            </div>

            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-1">
              <p className="text-[10px] font-bold text-rose-400 uppercase flex items-center gap-1.5"><Package size={12}/> Jauge d'estimation de rupture</p>
              <p className="text-xs text-white">Rupture estimée dans <strong className="text-rose-400 text-sm">{f.estimated_stockout_days} jours</strong></p>
            </div>
          </div>
        ))}
        {forecasts.length === 0 && (
          <div className="col-span-full p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
            Aucune prévision de vente générée. Modèle en cours d'entraînement...
          </div>
        )}
      </div>
    </div>
  );
}
