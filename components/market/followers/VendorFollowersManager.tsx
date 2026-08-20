'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Users, Send, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type VendorFollowersManagerProps = {
  isDarkMode: boolean;
  shopId?: string;
  userId?: string;
};

type Campaign = {
  id: string;
  message: string;
  date: string;
  reach: string;
};

export default function VendorFollowersManager({ isDarkMode, shopId, userId }: VendorFollowersManagerProps) {
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentCampaigns, setSentCampaigns] = useState<Campaign[]>([
    { id: '1', message: 'Flash Drop -20% sur toute notre collection pour nos abonnés fidèles !', date: "Aujourd'hui, 11:30", reach: '1,246 abonnés' }
  ]);

  // Charger le nombre d'abonnés réel depuis Supabase
  const fetchFollowerCount = async () => {
    if (!shopId) return;
    setLoading(true);
    try {
      const { count, error } = await supabase
        .from('shop_subscribers')
        .select('*', { count: 'exact', head: true })
        .eq('shop_id', shopId);

      if (error) throw error;
      setFollowerCount(count || 0);
    } catch (err: any) {
      console.error("Erreur lors de la récupération des abonnés :", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowerCount();
  }, [shopId]);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoMessage.trim()) {
      toast.error("Veuillez saisir un message de promotion !");
      return;
    }

    setLoading(true);
    try {
      // 1. Enregistrer l'action dans les logs d'audit sécurisés de Supabase
      if (userId) {
        const { error: logError } = await supabase.from('audit_logs').insert({
          user_id: userId,
          action: `Diffusion d'une campagne vendeur`,
          ip_address: '127.0.0.1',
          user_agent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Server',
          details: {
            shop_id: shopId,
            message: promoMessage,
            reach: followerCount
          }
        });
        if (logError) console.warn("Erreur log d'audit :", logError.message);
      }

      // 2. Diffuser en temps réel via Supabase Broadcast
      const channel = supabase.channel(`shop-campaigns-${shopId || 'global'}`);
      await channel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.send({
            type: 'broadcast',
            event: 'new_campaign',
            payload: {
              shopId,
              message: promoMessage,
              date: new Date().toISOString()
            }
          });
          supabase.removeChannel(channel);
        }
      });

      const newCampaign: Campaign = {
        id: Date.now().toString(),
        message: promoMessage,
        date: "À l'instant",
        reach: `${followerCount} abonnés`
      };

      setSentCampaigns([newCampaign, ...sentCampaigns]);
      toast.success("🚀 Campagne ciblée diffusée en temps réel avec succès aux abonnés !");
      setPromoMessage('');
    } catch (err: any) {
      toast.error(`Erreur d'envoi : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-4 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 w-full max-w-full ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-slate-200 text-slate-950'
    }`}>
      
      {/* En-tête de la section abonnés */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/30 shrink-0">
            <Users size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base md:text-lg font-black uppercase tracking-wider truncate">Gestion de mes Abonnés & Campagnes</h3>
            <p className="text-xs text-slate-400 truncate">Analysez l'engagement de votre communauté et diffusez des offres exclusives.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            type="button" 
            onClick={fetchFollowerCount}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white cursor-pointer"
            title="Rafraîchir les abonnés"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1">
            <Sparkles size={12} /> Espace Pro Marchand
          </span>
        </div>
      </div>

      {/* Portée de la communauté */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-500/40 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase text-orange-300">Portée de votre Communauté</h4>
          <p className="text-2xl font-black font-mono text-white">
            {followerCount} <span className="text-xs font-normal text-slate-300">abonnés connectés sur Supabase</span>
          </p>
        </div>
      </div>

      {/* Formulaire de diffusion */}
      <form onSubmit={handleSendBroadcast} className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Diffuser une Notification Promo aux Abonnés</h4>
        <textarea
          rows={3}
          value={promoMessage}
          onChange={(e) => setPromoMessage(e.target.value)}
          placeholder="Ex: Flash Drop -20% sur toute la nouvelle collection pour nos abonnés VIP..."
          className="w-full p-4 rounded-2xl border border-white/10 bg-black/30 text-xs text-white focus:border-orange-500 outline-none resize-none box-border"
          disabled={loading}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,122,0,0.4)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send size={14} /> Diffuser la Campagne
          </button>
        </div>
      </form>

      {/* Historique des campagnes */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Historique des Campagnes Diffusées ({sentCampaigns.length})</h4>
        <div className="space-y-2">
          {sentCampaigns.map((camp) => (
            <div key={camp.id} className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 box-border">
              <div className="space-y-1 w-full min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">Transmis à {camp.reach}</span>
                  <span className="text-[10px] text-slate-400 font-mono">• {camp.date}</span>
                </div>
                <p className="text-xs text-white font-medium break-words">"{camp.message}"</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}