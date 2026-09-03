'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ShieldAlert, ShieldCheck, History, Laptop, Smartphone, RefreshCw, LogOut } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type SecurityHistoryTabProps = {
  isDarkMode: boolean;
};

export default function SecurityHistoryTab({ isDarkMode }: SecurityHistoryTabProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUserId(data.user.id);
        fetchSessions(data.user.id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  const fetchSessions = async (uid: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('active_user_sessions')
        .select('*')
        .eq('user_id', uid)
        .order('last_seen_at', { ascending: false });
      
      if (error) throw error;
      setLogs(data || []);
    } catch (err: any) {
      toast.error(`Erreur chargement logs: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeOthers = async () => {
    if (!userId) return;
    toast.loading("Déconnexion des autres appareils...");
    try {
      const currentToken = localStorage.getItem('sb-session-token') || 'current_token_stub';
      const { error } = await supabase.rpc('revoke_other_sessions', { p_current_session_token: currentToken });
      
      if (error) throw error;
      
      toast.dismiss();
      toast.success("Toutes les autres sessions ont été révoquées avec succès !");
      fetchSessions(userId);
    } catch (err: any) {
      toast.dismiss();
      toast.error(`Erreur de révocation: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex justify-between items-start border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <History size={20} /> Journal & Historique de Sécurité
            </h3>
            <p className="text-xs text-slate-400 mt-1">Suivi en temps réel de toutes les connexions (active_user_sessions).</p>
          </div>
          <button
            onClick={handleRevokeOthers}
            className="px-4 py-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 font-bold text-xs flex items-center gap-2 hover:bg-red-500/30 transition-all cursor-pointer"
          >
            <LogOut size={16} /> Révoquer les autres sessions
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-6 text-[#00E5FF]">
            <RefreshCw className="animate-spin" size={20} />
          </div>
        ) : (
          <div className="space-y-3">
            {logs.length === 0 ? (
              <p className="text-center text-xs text-slate-500 py-4 font-mono">Aucune session active enregistrée.</p>
            ) : logs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-[#00E5FF]/40 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${!log.is_active ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {!log.is_active ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold">{log.device_info || 'Appareil Inconnu'}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        !log.is_active ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {!log.is_active ? 'Révoqué' : 'Actif'}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400">IP: {log.ip_address || 'N/A'} • Dernier accès: {new Date(log.last_seen_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}