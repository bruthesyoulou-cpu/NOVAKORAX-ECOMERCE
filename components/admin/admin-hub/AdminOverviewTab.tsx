'use client';

import { toast } from 'sonner';
import { ShieldAlert, TrendingUp, Users, ShoppingCart, Activity, ArrowRight } from 'lucide-react';

type AdminOverviewTabProps = {
  isDarkMode: boolean;
  onNavigateToSection?: (sectionId: string) => void;
};

export default function AdminOverviewTab({ isDarkMode, onNavigateToSection }: AdminOverviewTabProps) {
  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Activity size={20} /> Vue d'ensemble & Supervision Globale Novakorax
            </h3>
            <p className="text-xs text-slate-400 mt-1">Centre de contrôle universel raccordé à toutes les cartes du profil utilisateur.</p>
          </div>
          <span className="px-3 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
            Système 100% Opérationnel
          </span>
        </div>

        {/* Statistiques clés Admin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Users size={16} /> Utilisateurs & Vendeurs
            </div>
            <p className="text-2xl font-black font-mono">1,482</p>
            <p className="text-[10px] text-emerald-400 font-bold">+12% ce mois-ci</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00]">
              <ShoppingCart size={16} /> Commandes & Market
            </div>
            <p className="text-2xl font-black font-mono">3,920</p>
            <p className="text-[10px] text-emerald-400 font-bold">99.2% livrées</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
              <TrendingUp size={16} /> Volume Transactions
            </div>
            <p className="text-2xl font-black font-mono">48.5M FCFA</p>
            <p className="text-[10px] text-emerald-400 font-bold">Sécurisé par IA</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <ShieldAlert size={16} /> Alertes & Sécurité
            </div>
            <p className="text-2xl font-black font-mono">0</p>
            <p className="text-[10px] text-emerald-400 font-bold">Aucune anomalie</p>
          </div>
        </div>

        {/* Accès rapides vers les supervisions croisées */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Supervision directe des Cards Profil</h4>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                onNavigateToSection?.('profiles');
                toast.info("Redirection vers la gestion des Profils & Rôles...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>👤 Gérer Profils Client/Vendeur</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection?.('finance');
                toast.info("Redirection vers le contrôle Financier...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>💳 Contrôler Paiements & Litiges</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection?.('security');
                toast.info("Redirection vers la Sécurité Avancée...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>⚙️ Administrer Clés API & Sécurité</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection?.('master-ai');
                toast.info("Redirection vers l'IA Admin Master...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 text-[#00E5FF]"
            >
              <span>🤖 Piloter l'IA Admin Master</span> <ArrowRight size={12} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}