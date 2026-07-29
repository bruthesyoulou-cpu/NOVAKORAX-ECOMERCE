'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, ShieldCheck, Heart, Trophy, CheckCheck, Trash2, Sparkles, Radio } from 'lucide-react';

type ImpactNotificationsHubProps = {
  isDarkMode: boolean;
};

type ImpactNotification = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'donation' | 'blockchain' | 'gamification' | 'campaign';
  read: boolean;
};

export default function ImpactNotificationsHub({ isDarkMode }: ImpactNotificationsHubProps) {
  const [notifications, setNotifications] = useState<ImpactNotification[]>([
    {
      id: '1',
      title: 'Nouveau Don Enregistré ! 💖',
      description: 'Un don de 50,000 FCFA a été validé pour la Campagne Rentrée Scolaire FHT.',
      timestamp: 'Il y a 10 minutes',
      type: 'donation',
      read: false,
    },
    {
      id: '2',
      title: 'Bloc Blockchain Sécurisé ⛓️',
      description: 'Le bloc #18492041 a été validé et ancré de manière transparente sur le registre FHT.',
      timestamp: 'Il y a 1 heure',
      type: 'blockchain',
      read: false,
    },
    {
      id: '3',
      title: 'Niveau XP Gagné ! 🏆',
      description: 'Vous avez gagné +250 XP suite à votre dernière participation solidaire.',
      timestamp: 'Il y a 3 heures',
      type: 'gamification',
      read: true,
    },
    {
      id: '4',
      title: 'Lancement d\'une Nouvelle Campagne 🚀',
      description: 'La campagne de distribution de vivres à Brazzaville est officiellement lancée.',
      timestamp: 'Il y a 1 jour',
      type: 'campaign',
      read: true,
    },
  ]);

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    toast.success("Notification marquée comme lue.");
  };

  const handleClearAll = () => {
    setNotifications([]);
    toast.info("Toutes les notifications ont été effacées.");
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'donation': return <Heart size={18} className="text-[#FF7A00]" />;
      case 'blockchain': return <ShieldCheck size={18} className="text-[#00E5FF]" />;
      case 'gamification': return <Trophy size={18} className="text-amber-400" />;
      default: return <Sparkles size={18} className="text-emerald-400" />;
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#FF7A00]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-950'
    }`}>
      
      {/* En-tête des Notifications d'Impact */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FF7A00]/20 to-[#00E5FF]/20 text-[#FF7A00] border border-[#FF7A00]/30">
            <Bell size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Notifications d'Impact & Alertes</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase border border-[#00E5FF]/30 flex items-center gap-1">
                <Radio size={12} className="animate-pulse" /> Live Feed 📡
              </span>
            </div>
            <p className="text-xs text-slate-400">Suivez en temps réel l'impact de vos actions solidaires et les validations de la fondation.</p>
          </div>
        </div>

        {notifications.length > 0 && (
          <button 
            onClick={handleClearAll}
            className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2 hover:bg-rose-500/20 transition-all cursor-pointer"
          >
            <Trash2 size={14} /> Tout effacer
          </button>
        )}
      </div>

      {/* Liste des Notifications */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-black/30 border border-white/10 space-y-2">
            <Bell size={32} className="mx-auto text-slate-500 opacity-50" />
            <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Aucune notification pour le moment</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                notif.read ? 'bg-black/20 border-white/5 opacity-75' : 'bg-black/40 border-[#FF7A00]/40 shadow-[0_0_15px_rgba(255,122,0,0.15)]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 shrink-0 mt-0.5">
                  {getIconForType(notif.type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h5 className="text-xs font-bold text-white">{notif.title}</h5>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#FF7A00] animate-pulse" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{notif.description}</p>
                  <span className="text-[10px] text-slate-400 font-mono block pt-1">{notif.timestamp}</span>
                </div>
              </div>

              {!notif.read && (
                <button 
                  onClick={() => handleMarkAsRead(notif.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/30 text-[#FF7A00] text-[10px] font-black uppercase tracking-wider hover:bg-[#FF7A00]/30 transition-all cursor-pointer shrink-0 flex items-center gap-1"
                >
                  <CheckCheck size={14} /> Lire
                </button>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}