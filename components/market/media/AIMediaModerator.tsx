'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Bot, AlertTriangle, CheckCircle2, Trash2, Eye, Filter, RefreshCw } from 'lucide-react';

type FlaggedComment = {
  id: string;
  user: string;
  content: string;
  reason: string;
  timestamp: string;
  riskLevel: 'Faible' | 'Modéré' | 'Critique';
};

type AIMediaModeratorProps = {
  isDarkMode: boolean;
};

export default function AIMediaModerator({ isDarkMode }: AIMediaModeratorProps) {
  const [commentsQueue, setCommentsQueue] = useState<FlaggedComment[]>([
    {
      id: 'c-1',
      user: 'User_Spam99',
      content: 'Cliquez ici pour gagner de l’argent facile sur ce lien suspect !!',
      reason: 'Détection de lien externe non sécurisé / Spam',
      timestamp: 'Il y a 2 min',
      riskLevel: 'Critique'
    },
    {
      id: 'c-2',
      user: 'Kev_Street',
      content: 'Super collection de hoodies Novakorax, force à vous !',
      reason: 'Langage positif / Conforme',
      timestamp: 'Il y a 5 min',
      riskLevel: 'Faible'
    },
    {
      id: 'c-3',
      user: 'Anon_77',
      content: 'Ce produit est nul, achetez ailleurs...',
      reason: 'Langage potentiellement toxique / Hors charte',
      timestamp: 'Il y a 12 min',
      riskLevel: 'Modéré'
    }
  ]);

  const [isScanning, setIsScanning] = useState<boolean>(false);

  const handleApproveComment = (id: string, user: string) => {
    setCommentsQueue(prev => prev.filter(c => c.id !== id));
    toast.success(`✅ Commentaire de ${user} validé et publié par l'IA Master.`);
  };

  const handleDeleteComment = (id: string) => {
    setCommentsQueue(prev => prev.filter(c => c.id !== id));
    toast.error(`🗑️ Commentaire bloqué et supprimé définitivement de la diffusion.`);
  };

  const handleRunFullScan = () => {
    setIsScanning(true);
    toast.info("🤖 IA Master : Analyse complète du flux social et des commentaires en cours...");

    setTimeout(() => {
      setIsScanning(false);
      toast.success("🛡️ Scan de modération terminé : 100% des flux sécurisés.");
    }, 1500);
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-[#00E5FF]/25 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Modération Automatique IA Master</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 uppercase border border-emerald-500/30">
                Bouclier Actif 🛡️
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Filtrage comportemental des spams, liens malveillants et contenus inappropriés en temps réel.
            </p>
          </div>
        </div>

        <button
          onClick={handleRunFullScan}
          disabled={isScanning}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
        >
          {isScanning ? (
            <>
              <RefreshCw size={15} className="animate-spin" />
              <span>Scan en cours...</span>
            </>
          ) : (
            <>
              <Filter size={15} />
              <span>Lancer un Scan Global</span>
            </>
          )}
        </button>
      </div>

      {/* File d'attente des commentaires sous surveillance IA */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            File de modération ({commentsQueue.length} éléments en attente d'arbitrage)
          </h4>
          <span className="text-[10px] font-mono text-purple-300 flex items-center gap-1">
            <Bot size={13} className="text-[#00E5FF]" /> Supervisé par IA Master Heaven Terrence
          </span>
        </div>

        {commentsQueue.length === 0 ? (
          <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
            <CheckCircle2 size={32} className="mx-auto text-emerald-400" />
            <p className="text-xs font-bold text-slate-300">Aucun contenu suspect en attente. Tout est propre !</p>
          </div>
        ) : (
          <div className="space-y-3">
            {commentsQueue.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-[#00E5FF]">{item.user}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                      item.riskLevel === 'Critique' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      item.riskLevel === 'Modéré' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      Risque : {item.riskLevel}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                  </div>
                  
                  <p className="text-xs text-slate-200 italic bg-white/5 p-2 rounded-xl border border-white/5">
                    "{item.content}"
                  </p>

                  <p className="text-[10px] text-purple-300 flex items-center gap-1">
                    <AlertTriangle size={12} className="text-amber-400" /> Motif IA : {item.reason}
                  </p>
                </div>

                {/* Actions Admin / IA */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => handleApproveComment(item.id, item.user)}
                    className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                  >
                    <CheckCircle2 size={14} /> Autoriser
                  </button>
                  <button
                    onClick={() => handleDeleteComment(item.id)}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Bloquer
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}