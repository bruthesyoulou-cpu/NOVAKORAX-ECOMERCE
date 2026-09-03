'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ToggleLeft, ToggleRight, Loader2, Sparkles, Box, ShieldCheck, Map, Users } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type FeatureFlag = {
  id: string;
  flag_key: string;
  flag_name: string;
  is_enabled: boolean;
  description: string;
};

export default function FeatureFlagsGrid({ isDarkMode }: { isDarkMode: boolean }) {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) setCurrentUser(session.user);
      } catch (err) {}
    };
    getSession();
  }, []);

  const fetchFlags = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('app_feature_flags')
        .select('*')
        .order('flag_name', { ascending: true });

      if (!error && data) {
        setFlags(data);
      } else {
        setFlags([]);
      }
    } catch (err) {
      setFlags([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlags();

    const channel = supabase
      .channel(`admin:feature-flags-${Math.random()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_feature_flags' }, () => {
        fetchFlags();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleToggle = async (flagKey: string, currentStatus: boolean) => {
    if (!currentUser) {
      toast.error("Non autorisé.");
      return;
    }

    setToggling(flagKey);
    try {
      const { error } = await supabase.rpc('toggle_feature_flag_live', {
        p_flag_key: flagKey,
        p_enabled: !currentStatus,
        p_admin_id: currentUser.id
      });

      if (!error) {
        toast.success(`🎛️ IA Master : Le module a été ${!currentStatus ? 'activé' : 'désactivé'} en direct !`);
        fetchFlags();
      } else {
        toast.error("Échec de la bascule du module.");
      }
    } catch (err) {
      toast.error("Erreur réseau RPC.");
    } finally {
      setToggling(null);
    }
  };

  const getIcon = (key: string) => {
    if (key.includes('market')) return <Box size={20} />;
    if (key.includes('ar') || key.includes('3d')) return <Sparkles size={20} />;
    if (key.includes('delivery') || key.includes('gps')) return <Map size={20} />;
    if (key.includes('fht') || key.includes('foundation')) return <ShieldCheck size={20} />;
    if (key.includes('cart') || key.includes('collaborative')) return <Users size={20} />;
    return <ToggleRight size={20} />;
  };

  if (loading && flags.length === 0) {
    return <div className="text-center p-8 text-slate-400 font-mono animate-pulse">Chargement des Feature Flags...</div>;
  }

  return (
    <div className="space-y-4">
      <h4 className="font-bold flex items-center gap-2 text-indigo-400"><ToggleRight size={18} /> CONSOLE DES FEATURE FLAGS</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {flags.length > 0 ? flags.map(flag => (
          <div key={flag.id} className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
            flag.is_enabled ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-black/40 border-white/10 opacity-70'
          }`}>
            <div className="flex items-start gap-3">
              <div className={flag.is_enabled ? 'text-indigo-400' : 'text-slate-500'}>
                {getIcon(flag.flag_key)}
              </div>
              <div>
                <h5 className="font-bold text-sm text-white">{flag.flag_name}</h5>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{flag.description}</p>
                <code className="text-[9px] text-indigo-300/50 mt-1 block">{flag.flag_key}</code>
              </div>
            </div>
            
            <button 
              onClick={() => handleToggle(flag.flag_key, flag.is_enabled)}
              disabled={toggling === flag.flag_key}
              className={`p-2 rounded-xl transition-all ${
                toggling === flag.flag_key ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'
              }`}
            >
              {toggling === flag.flag_key ? (
                 <Loader2 size={24} className="animate-spin text-slate-400" />
              ) : flag.is_enabled ? (
                 <ToggleRight size={28} className="text-emerald-400" />
              ) : (
                 <ToggleLeft size={28} className="text-slate-500" />
              )}
            </button>
          </div>
        )) : (
          <div className="col-span-2 text-center p-4 text-slate-400 bg-black/20 rounded-xl border border-white/5">Aucun feature flag configuré en base.</div>
        )}
      </div>
    </div>
  );
}
