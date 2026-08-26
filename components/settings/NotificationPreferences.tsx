'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Bell, ToggleLeft, ToggleRight, Sparkles, Navigation, Users, MessageSquare } from 'lucide-react';

type Preference = {
  key: string;
  name: string;
  is_enabled: boolean;
  description: string;
};

const DEFAULT_PREFERENCES: Preference[] = [
  {
    key: 'vip_drops',
    name: 'Drops VIP & Collections limitées',
    is_enabled: true,
    description: 'Alertes instantanées pour les tirages au sort (Raffles) et pièces rares.',
  },
  {
    key: 'gps_tracking',
    name: 'Suivi de livraison GPS',
    is_enabled: true,
    description: 'Notifications de géolocalisation en temps réel pour vos livraisons terrain.',
  },
  {
    key: 'shared_cart',
    name: 'Panier partagé collaboratif',
    is_enabled: true,
    description: 'Mises à jour lors de l\'ajout ou de l\'achat groupé par vos amis.',
  },
  {
    key: 'chat_messages',
    name: 'Chat & Notifications de transaction',
    is_enabled: true,
    description: 'Discussions en direct avec les vendeurs, acheteurs et livreurs.',
  }
];

export default function NotificationPreferences() {
  const [preferences, setPreferences] = useState<Preference[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('novakorax_notification_preferences');
    if (saved) {
      try {
        setPreferences(JSON.parse(saved));
      } catch (e) {
        setPreferences(DEFAULT_PREFERENCES);
      }
    } else {
      setPreferences(DEFAULT_PREFERENCES);
      localStorage.setItem('novakorax_notification_preferences', JSON.stringify(DEFAULT_PREFERENCES));
    }
  }, []);

  const handleToggle = (key: string) => {
    const updated = preferences.map((pref) => {
      if (pref.key === key) {
        const nextState = !pref.is_enabled;
        toast.success(`Alerte [${pref.name}] ${nextState ? 'activée' : 'désactivée'} !`);
        return { ...pref, is_enabled: nextState };
      }
      return pref;
    });

    setPreferences(updated);
    localStorage.setItem('novakorax_notification_preferences', JSON.stringify(updated));
  };

  const getIcon = (key: string) => {
    switch (key) {
      case 'vip_drops':
        return <Sparkles size={16} className="text-amber-400" />;
      case 'gps_tracking':
        return <Navigation size={16} className="text-cyan-400" />;
      case 'shared_cart':
        return <Users size={16} className="text-purple-400" />;
      case 'chat_messages':
        return <MessageSquare size={16} className="text-emerald-400" />;
      default:
        return <Bell size={16} className="text-slate-400" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-slate-300">
        <Bell size={16} className="text-cyan-400" />
        <span className="text-xs font-bold uppercase tracking-wider font-mono">Préférences de Notification</span>
      </div>

      <div className="space-y-3">
        {preferences.map((pref) => (
          <div
            key={pref.key}
            className="p-4 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-white/5 shrink-0 mt-0.5">
                {getIcon(pref.key)}
              </div>
              <div className="space-y-0.5">
                <h5 className="text-xs font-bold text-white">{pref.name}</h5>
                <p className="text-[10px] text-slate-400 max-w-[320px]">{pref.description}</p>
              </div>
            </div>

            <button
              onClick={() => handleToggle(pref.key)}
              className="p-1 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              {pref.is_enabled ? (
                <ToggleRight size={30} className="text-cyan-400" />
              ) : (
                <ToggleLeft size={30} className="text-slate-500" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
