'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Users, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type VendorFollowersManagerProps = {
  isDarkMode: boolean;
};

type Campaign = {
  id: string;
  message: string;
  date: string;
  reach: string;
};

export default function VendorFollowersManager({ isDarkMode }: VendorFollowersManagerProps) {
  const [followerCount, setFollowerCount] = useState<number>(1246);
  const [promoMessage, setPromoMessage] = useState('');
  const [sentCampaigns, setSentCampaigns] = useState<Campaign[]>([
    { id: '1', message: 'Flash Drop -20% sur toute notre collection pour nos abonnés fidèles !', date: "Aujourd'hui, 11:30", reach: '1,246 abonnés' }
  ]);

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoMessage.trim()) {
      toast.error("Veuillez saisir un message de promotion !");
      return;
    }
    
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      message: promoMessage,
      date: "À l'instant",
      reach: `${followerCount.toLocaleString()} abonnés`
    };

    setSentCampaigns([newCampaign, ...sentCampaigns]);
    securityService.logAction(`Diffusion d'une campagne vendeur : "${promoMessage}"`, 'Marchand Pro', 'INFO');
    toast.success("🚀 Campagne ciblée envoyée avec succès à vos abonnés !");
    setPromoMessage('');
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
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1 shrink-0">
          <Sparkles size={12} /> Espace Pro Marchand
        </span>
      </div>

      {/* Portée de la communauté */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-500/40 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase text-orange-300">Portée de votre Communauté</h4>
          <p className="text-2xl font-black font-mono text-white">{followerCount.toLocaleString()} <span className="text-xs font-normal text-slate-300">abonnés actifs</span></p>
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
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(255,122,0,0.4)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2"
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