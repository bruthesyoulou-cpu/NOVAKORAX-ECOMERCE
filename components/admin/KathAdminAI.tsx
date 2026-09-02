'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bot, Sparkles, TrendingUp, Lightbulb, ArrowUpRight, Zap, CheckCircle2 } from "lucide-react";

type KathAdminAIProps = {
  isDarkMode: boolean;
};

export default function KathAdminAI({ isDarkMode }: KathAdminAIProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [activeWeatherFeed, setActiveWeatherFeed] = useState(true);
  const [morphoGuideline, setMorphoGuideline] = useState('Oversize & Cargo (Streetwear)');

  const handleRunAnalysis = () => {
    setAnalyzing(true);
    toast.info("L'IA KATH analyse les flux de données et l'historique des ventes...");
    setTimeout(() => {
      setAnalyzing(false);
      toast.success("Analyse prédictive et recommandations actualisées avec succès !");
    }, 1500);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Bot size={20} className="text-[#00E5FF]" /> ASSISTANTE IA KATH – MODULE ADMIN
          </h2>
          <p className="text-xs text-slate-400 mt-1">Intelligence artificielle prédictive, recommandations proactives et analyse de performance.</p>
          <div className="mt-3 flex items-center">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              ((o)) Base de données synchronisée
            </span>
          </div>
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <Sparkles size={14} className={analyzing ? "animate-spin" : ""} /> Relancer l'Analyse KATH
        </button>
      </div>

      {/* Suggestions proactives de KATH */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-1.5">
          <Lightbulb size={16} /> Recommandations Proactives & Stratégiques
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 hover:border-[#00E5FF]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                Priorité Haute
              </span>
              <Zap size={16} className="text-[#00E5FF]" />
            </div>
            <h4 className="text-sm font-bold text-white">Déploiement de la mise à jour système</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              « Je recommande de lancer le déploiement de la mise à jour avant le week-end pour anticiper la hausse du trafic sur le Hub Vendeur. »
            </p>
            <button
              onClick={() => toast.success("Action KATH appliquée : Déploiement programmé !")}
              className="text-[11px] font-bold text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer pt-1"
            >
              Appliquer cette suggestion <ArrowUpRight size={12} />
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-3 hover:border-[#FF7A00]/40 transition-all">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/30">
                Campagne FHT
              </span>
              <TrendingUp size={16} className="text-[#FF7A00]" />
            </div>
            <h4 className="text-sm font-bold text-white">Optimisation des dons FHT Fondation</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              « Les pics de dons surviennent généralement entre 19h et 21h. Planifiez une notification ciblée à cette heure pour booster la campagne en cours. »
            </p>
            <button
              onClick={() => toast.success("Action KATH appliquée : Notification ciblée planifiée !")}
              className="text-[11px] font-bold text-[#FF7A00] hover:underline flex items-center gap-1 cursor-pointer pt-1"
            >
              Programmer la notification <ArrowUpRight size={12} />
            </button>
          </div>

        </div>
      </div>

      {/* Analyse Prédictive des Ventes & Dons */}
      <div className="p-6 rounded-2xl border border-white/10 bg-black/30 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
          <TrendingUp size={16} /> Prédictions KATH (Prochaines 48h)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          
          <div className="p-4 rounded-xl border border-white/5 bg-black/20 space-y-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Croissance Ventes Prévue</p>
            <p className="text-lg font-black text-white font-mono">+28.5%</p>
            <p className="text-[10px] text-emerald-400">Tendance haussière streetwear</p>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-black/20 space-y-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Objectif Dons FHT</p>
            <p className="text-lg font-black text-white font-mono">84% Atteint</p>
            <p className="text-[10px] text-emerald-400">Objectif journalier en bonne voie</p>
          </div>

          <div className="p-4 rounded-xl border border-white/5 bg-black/20 space-y-1">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Indice de Stabilité IA</p>
            <p className="text-lg font-black text-[#00E5FF] font-mono">99.9%</p>
            <p className="text-[10px] text-slate-400">Aucune anomalie détectée</p>
          </div>

        </div>
      </div>

      {/* Innovation 4 Admin : Directives Styliste Météo & Morpho */}
      <div className="p-6 rounded-2xl border border-cyan-500/30 bg-black/40 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
            <Sparkles size={16} /> Directives Styliste Météo & Morpho
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            KATH Stylist Core Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
            <h4 className="text-xs font-bold text-white">🌤️ Recommandations Météorologiques</h4>
            <p className="text-[11px] text-slate-300">
              Adapte les recommandations de vêtements selon les API météo en temps réel (Dakar, Abidjan, Paris).
            </p>
            <div className="flex items-center gap-2.5 select-none cursor-pointer">
              <input 
                type="checkbox" 
                id="weatherFeedToggle"
                checked={activeWeatherFeed} 
                onChange={(e) => setActiveWeatherFeed(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-black text-[#00E5FF] focus:ring-0 cursor-pointer"
              />
              <label htmlFor="weatherFeedToggle" className="text-xs font-mono text-emerald-400 font-bold cursor-pointer">
                {activeWeatherFeed ? "✓ Flux météo temps réel actif" : "✗ Flux météo désactivé (Mode statique)"}
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
            <h4 className="text-xs font-bold text-white">📸 Analyse Morphologique par Vision IA</h4>
            <p className="text-[11px] text-slate-300">
              Règle de filtrage prioritaire des coupes de vêtements selon l'analyse morphologique de l'utilisateur.
            </p>
            <div className="space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400 block">Directive morphologique :</label>
              <select
                value={morphoGuideline}
                onChange={(e) => setMorphoGuideline(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white outline-none cursor-pointer focus:border-[#00E5FF]"
              >
                <option value="Oversize & Cargo (Streetwear)" className="bg-slate-900">Oversize & Cargo (Streetwear)</option>
                <option value="Slim Fit & Tailored (Classique)" className="bg-slate-900">Slim Fit & Tailored (Classique)</option>
                <option value="Regular & Standard (Unisexe)" className="bg-slate-900">Regular & Standard (Unisexe)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => toast.success("Directives Styliste IA enregistrées et propagées sur toute l'application !")}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-md"
          >
            Enregistrer les Directives Styliste
          </button>
        </div>
      </div>

    </div>
  );
}