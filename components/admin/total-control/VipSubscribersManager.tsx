'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Crown, Sparkles, CheckCircle, Clock } from 'lucide-react';

type VipSubscriber = {
  id: string;
  user_id: string;
  tier: string;
  status: string;
  expires_at: string;
  profiles: {
    full_name: string;
    email: string;
  } | null;
};

export default function VipSubscribersManager() {
  const [subscribers, setSubscribers] = useState<VipSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [granting, setGranting] = useState<string | null>(null);

  useEffect(() => {
    fetchVipSubscribers();
  }, []);

  const fetchVipSubscribers = async () => {
    setLoading(true);
    try {
      // Jointure avec la table profiles
      const { data, error } = await supabase
        .from('vip_subscribers_registry')
        .select(`
          *,
          profiles (full_name, email)
        `)
        .order('expires_at', { ascending: false });
      
      if (data && !error) {
        setSubscribers(data as unknown as VipSubscriber[]);
      }
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  const handleGrantVip = async (userId: string) => {
    setGranting(userId);
    toast.info("✨ Octroi du Statut VIP d'Honneur en cours...");

    try {
      // 30 jours à partir de maintenant
      const newExpiry = new Date();
      newExpiry.setDate(newExpiry.getDate() + 30);

      const { error } = await supabase
        .from('vip_subscribers_registry')
        .upsert({
          user_id: userId,
          tier: 'Honorary_VIP',
          status: 'active',
          expires_at: newExpiry.toISOString()
        }, { onConflict: 'user_id' });

      if (!error) {
        toast.success("👑 Statut VIP d'Honneur octroyé avec succès ! (30 jours)");
        await fetchVipSubscribers();
      } else {
        toast.error(`Échec: ${error.message}`);
      }
    } catch (err) {} finally {
      setGranting(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 animate-pulse font-mono text-sm">Chargement du registre VIP...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <Crown size={24} />
        </div>
        <div>
          <h4 className="text-base font-black uppercase text-white tracking-wider">Abonnés VIP & Flux Marchands</h4>
          <p className="text-[10px] text-slate-400 font-mono">Supervision des privilèges et octrois d'honneur en direct</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subscribers.map((sub) => {
          const isExpired = new Date(sub.expires_at) < new Date();
          const isActive = sub.status === 'active' && !isExpired;

          return (
            <div key={sub.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between hover:border-amber-500/30 transition-colors group">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h5 className="font-bold text-white text-sm">{sub.profiles?.full_name || 'Utilisateur Inconnu'}</h5>
                    <p className="text-[10px] text-slate-400 font-mono">{sub.profiles?.email}</p>
                  </div>
                  {isActive ? (
                    <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <Sparkles size={16} />
                    </span>
                  ) : (
                    <span className="p-1.5 rounded-lg bg-slate-500/20 text-slate-400 border border-white/10">
                      <Clock size={16} />
                    </span>
                  )}
                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Tier:</span>
                    <span className="font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">{sub.tier}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Statut:</span>
                    {isActive ? (
                      <span className="flex items-center gap-1 text-emerald-400"><CheckCircle size={12}/> Actif</span>
                    ) : (
                      <span className="text-rose-400">Expiré / Inactif</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Expiration:</span>
                    <span className="text-slate-300 font-mono">{new Date(sub.expires_at).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleGrantVip(sub.user_id)}
                disabled={granting === sub.user_id}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 text-slate-300 border border-white/10 hover:border-amber-500/40 text-xs font-black uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {granting === sub.user_id ? 'Application...' : <><Sparkles size={14} /> Octroyer Statut VIP d'Honneur</>}
              </button>
            </div>
          );
        })}

        {subscribers.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
            Aucun abonné VIP enregistré.
          </div>
        )}
      </div>
    </div>
  );
}
