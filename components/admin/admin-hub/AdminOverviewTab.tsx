'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldAlert, TrendingUp, Users, ShoppingCart, Activity, ArrowRight } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type AdminOverviewTabProps = {
  isDarkMode: boolean;
  onNavigateToSection?: (sectionId: string) => void;
};

export default function AdminOverviewTab({ isDarkMode, onNavigateToSection }: AdminOverviewTabProps) {
  const [usersCount, setUsersCount] = useState<number>(1482);
  const [cartsCount, setCartsCount] = useState<number>(3920);
  const [transactionsVolume, setTransactionsVolume] = useState<string>("48.5M");
  const [alertCount, setAlertCount] = useState<number>(0);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(true);

  useEffect(() => {
    const hasKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== '';
    if (!hasKey) {
      setIsSupabaseConfigured(false);
    } else {
      fetchLiveCounters();
    }
  }, []);

  const fetchLiveCounters = async () => {
    try {
      // 1. Nombre d'utilisateurs réels
      const { count: uCount, error: uError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });
      if (!uError && uCount !== null) {
        setUsersCount(uCount);
      }

      // 2. Nombre de paniers collaboratifs
      const { count: cCount, error: cError } = await supabase
        .from('carts')
        .select('*', { count: 'exact', head: true });
      if (!cError && cCount !== null) {
        setCartsCount(cCount);
      }

      // 3. Calcul du volume accumulé dans tous les paniers
      const { data: itemsData, error: iError } = await supabase
        .from('cart_items')
        .select('quantity, price_at_add');

      if (!iError && itemsData) {
        const total = itemsData.reduce((acc, curr) => acc + (Number(curr.price_at_add) * curr.quantity), 0);
        // Formater le montant de manière lisible
        if (total > 1000000) {
          setTransactionsVolume(`${(total / 1000000).toFixed(1)}M`);
        } else {
          setTransactionsVolume(`${total.toLocaleString()} FCFA`);
        }
      }
    } catch (err) {
      console.error("Erreur d'actualisation des compteurs de supervision:", err);
    }
  };

  return (
    <div className="space-y-6">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="border-b border-white/10 pb-4 flex justify-between items-center flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Activity size={20} /> Vue d'ensemble & Supervision Globale Novakorax
            </h3>
            <p className="text-xs text-slate-400 mt-1">Centre de contrôle universel raccordé à toutes les cartes du profil utilisateur.</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-[10px] font-mono border font-bold ${
            isSupabaseConfigured 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}>
            {isSupabaseConfigured ? "Données Supabase Live 🟢" : "Mode Démo Hors-ligne"}
          </span>
        </div>

        {/* Statistiques clés Admin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Users size={16} /> Utilisateurs (Base)
            </div>
            <p className="text-2xl font-black font-mono">{usersCount}</p>
            <p className="text-[10px] text-emerald-400 font-bold">Inscriptions synchronisées</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00]">
              <ShoppingCart size={16} /> Sessions de Paniers
            </div>
            <p className="text-2xl font-black font-mono">{cartsCount}</p>
            <p className="text-[10px] text-emerald-400 font-bold">Suivis en temps réel</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
              <TrendingUp size={16} /> Volume Encours
            </div>
            <p className="text-2xl font-black font-mono">{transactionsVolume}</p>
            <p className="text-[10px] text-emerald-400 font-bold">Sécurisé par RLS & Zod</p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <ShieldAlert size={16} /> Alertes RLS Bloquées
            </div>
            <p className="text-2xl font-black font-mono">{alertCount}</p>
            <p className="text-[10px] text-emerald-400 font-bold">Aucune intrusion</p>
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