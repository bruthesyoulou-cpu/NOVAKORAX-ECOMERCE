'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldAlert, Zap, Lock, Users, Store, Activity, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { RealtimeSocketPool } from '@/utils/realtimePool';

type TotalAdminControlCardProps = {
  isDarkMode: boolean;
};

export default function TotalAdminControlCard({ isDarkMode }: TotalAdminControlCardProps) {
  const [globalLockdown, setGlobalLockdown] = useState(false);
  const [aiAutoModeration, setAiAutoModeration] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchLockState = async () => {
      try {
        const { data, error } = await supabase
          .from('platform_system_state')
          .select('emergency_lock')
          .eq('id', 1)
          .single();
        if (!error && data) {
          setGlobalLockdown(data.emergency_lock);
        }
      } catch (err) {
        console.error("Impossible de récupérer l'état système", err);
      }
    };
    fetchLockState();
  }, []);

  const handleTriggerLockdown = async () => {
    setIsLoading(true);
    const newLockState = !globalLockdown;
    try {
      // 1. Mettre à jour l'état dans PostgreSQL
      const { error } = await supabase
        .from('platform_system_state')
        .update({ emergency_lock: newLockState })
        .eq('id', 1);

      if (error) throw error;

      // 2. Émettre le broadcast temps réel sur system:emergency_lock
      const channel = RealtimeSocketPool.acquireChannel('system:emergency_lock');
      await channel.send({
        type: 'broadcast',
        event: 'lock_trigger',
        payload: { locked: newLockState }
      });
      RealtimeSocketPool.releaseChannel('system:emergency_lock');

      setGlobalLockdown(newLockState);
      toast.warning(newLockState 
        ? "🚨 Verrouillage total de sécurité de la plateforme activé !" 
        : "✅ Système déverrouillé et opérationnel."
      );
    } catch (err: any) {
      console.error("Erreur de modification du verrou d'urgence", err);
      toast.error(`Erreur d'exécution : ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAiModeration = () => {
    setAiAutoModeration(!aiAutoModeration);
    toast.success(!aiAutoModeration ? "🤖 Modération IA Master activée en mode strict." : "Mode modération standard.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#071630]/95 border-[#00E5FF]/40 text-white' : 'bg-white border-slate-300 text-slate-900'
    }`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-red-500/20 to-cyan-500/20 text-[#00E5FF] border border-[#00E5FF]/40">
            <Zap size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">21. Contrôle Total & Super-Administration IA</h3>
            <p className="text-xs text-slate-400">Supervision globale, privilèges absolus et sécurité des flux Market & Abonnés.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
          Niveau Admin Maître 👑
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
          <span className="text-[10px] uppercase text-slate-400 font-bold">Boutiques Actives</span>
          <div className="text-2xl font-black text-[#00E5FF]">48</div>
          <span className="text-[9px] text-emerald-400">12 souscriptions Premium</span>
        </div>
        <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
          <span className="text-[10px] uppercase text-slate-400 font-bold">Total Abonnés Market</span>
          <div className="text-2xl font-black text-amber-400">12,450</div>
          <span className="text-[9px] text-cyan-400">Réseau social e-commerce actif</span>
        </div>
        <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
          <span className="text-[10px] uppercase text-slate-400 font-bold">Sécurité IA Master</span>
          <div className="text-2xl font-black text-emerald-400">100% Sûr</div>
          <span className="text-[9px] text-emerald-400">0 alerte de spam détectée</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 pt-2">
        <button
          onClick={handleTriggerLockdown}
          disabled={isLoading}
          className={`flex-1 py-3 px-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
            globalLockdown
              ? 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)]'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ShieldAlert size={16} />
          <span>{isLoading ? 'Opération...' : globalLockdown ? '🔓 Désactiver le Verrouillage Total' : '🚨 Verrouillage d\'Urgence (Lockdown)'}</span>
        </button>

        <button
          onClick={handleToggleAiModeration}
          className="flex-1 py-3 px-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-black uppercase tracking-wider hover:bg-cyan-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Activity size={16} />
          <span>{aiAutoModeration ? '🤖 IA Modération : Stricte' : '🤖 IA Modération : Standard'}</span>
        </button>
      </div>
    </div>
  );
}