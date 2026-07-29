'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Cpu, TrendingUp, Package, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type PredictiveAIHubProps = {
  isDarkMode: boolean;
};

type PredictionItem = {
  id: string;
  type: 'stock' | 'sales' | 'threat';
  title: string;
  description: string;
  confidence: number;
  urgency: 'Faible' | 'Moyenne' | 'Critique';
};

export default function PredictiveAIHub({ isDarkMode }: PredictiveAIHubProps) {
  const [predictions, setPredictions] = useState<PredictionItem[]>([
    {
      id: 'pred-1',
      type: 'sales',
      title: 'Pic de vente anticipé : Veste Cyberpunk FHT',
      description: 'Hausse estimée de +45% des commandes d\'ici le week-end prochain suite aux tendances du Fil Social.',
      confidence: 94,
      urgency: 'Moyenne'
    },
    {
      id: 'pred-2',
      type: 'stock',
      title: 'Alerte Rupture de Stock imminente',
      description: 'Le stock du Hoodie Noir (Taille L) passera sous le seuil critique d\'ici 48 heures.',
      confidence: 89,
      urgency: 'Critique'
    },
    {
      id: 'pred-3',
      type: 'threat',
      title: 'Tentative d\'intrusion bloquée proactivement',
      description: 'L\'IA Master a neutralisé une tentative de force brute sur l\'API du Market (IP isolée).',
      confidence: 99,
      urgency: 'Critique'
    }
  ]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    securityService.logAction("Lancement d'une analyse prédictive globale par l'IA Master", 'Admin Principal', 'INFO');

    setTimeout(() => {
      setIsAnalyzing(false);
      toast.success("✨ Analyse prédictive terminée : Nouvelles tendances et menaces actualisées !");
    }, 1500);
  };

  const handleResolvePrediction = (id: string, title: string) => {
    securityService.logAction(`Action corrective validée par l'admin sur la prédiction : ${title}`, 'Admin Principal', 'WARNING');
    setPredictions(predictions.filter(p => p.id !== id));
    toast.info("Prédiction traitée et consignée dans les registres d'audit.");
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 sm:space-y-8 transition-colors duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-purple-500/25 text-[#00E5FF] border border-cyan-500/40">
            <Cpu size={28} />
          </div>
          <div>
            <h3 className="text-base sm:text-xl font-black uppercase tracking-wider">IA Prédictive & Proactive</h3>
            <p className="text-xs text-slate-400">Anticipation des ventes, des ruptures de stocks et neutralisation des menaces en amont.</p>
          </div>
        </div>

        <button 
          onClick={handleRunAnalysis}
          disabled={isAnalyzing}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-purple-500 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
        >
          <RefreshCw size={14} className={isAnalyzing ? 'animate-spin' : ''} />
          {isAnalyzing ? 'Analyse en cours...' : 'Lancer une Analyse Prédictive'}
        </button>
      </div>

      {/* Cartes de statistiques / aperçu rapide */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5"><TrendingUp size={14} className="text-[#00E5FF]" /> Fiabilité Prédictive</p>
          <h4 className="text-2xl font-black font-mono text-[#00E5FF]">94.2%</h4>
          <p className="text-[10px] text-emerald-400">Basé sur les 30 derniers jours</p>
        </div>
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5"><Package size={14} className="text-[#FF7A00]" /> Risques de Stock</p>
          <h4 className="text-2xl font-black font-mono text-[#FF7A00]">1 Article</h4>
          <p className="text-[10px] text-amber-400">Action recommandée requise</p>
        </div>
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5"><ShieldAlert size={14} className="text-rose-400" /> Menaces Neutralisées</p>
          <h4 className="text-2xl font-black font-mono text-rose-400">12 Bloquées</h4>
          <p className="text-[10px] text-emerald-400">Sécurité maximale active</p>
        </div>
      </div>

      {/* Liste des prédictions et alertes proactives */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Insights & Actions Proactives ({predictions.length})</h4>
        <div className="grid grid-cols-1 gap-4">
          {predictions.map((p) => (
            <div key={p.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                    p.type === 'sales' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                    p.type === 'stock' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {p.type.toUpperCase()}
                  </span>
                  <span className="text-xs font-black text-white">{p.title}</span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">Confiance : {p.confidence}%</span>
                </div>
                <p className="text-xs text-slate-300">{p.description}</p>
              </div>

              <button 
                onClick={() => handleResolvePrediction(p.id, p.title)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border border-white/10 flex items-center justify-center gap-1.5"
              >
                <Sparkles size={14} className="text-[#00E5FF]" /> Traiter l'alerte
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}