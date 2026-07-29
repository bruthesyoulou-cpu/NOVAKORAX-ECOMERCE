'use client';

import { useState } from 'react';
import { Activity, MessageSquare, Clock, Flame } from 'lucide-react';

type ActivityEngagementProps = {
  isDarkMode: boolean;
};

export default function ActivityEngagement({ isDarkMode }: ActivityEngagementProps) {
  const [activities, setActivities] = useState([
    { id: 1, action: 'Publication Catalogue', detail: 'Ajout de 3 nouveaux articles à la collection Streetwear', time: 'Il y a 2 heures', icon: Flame },
    { id: 2, action: 'Interaction Communautaire', detail: 'Commentaire sur la campagne solidaire de la Fondation HT', time: 'Hier', icon: MessageSquare },
    { id: 3, action: 'Session Active', detail: 'Temps passé sur la plateforme : 4h 30m cette semaine', time: 'Cette semaine', icon: Clock },
  ]);

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Activity size={20} /> Activité & Engagement
          </h3>
          <p className="text-xs text-slate-400 mt-1">Suivi de vos publications, interactions sociales et temps d'activité global.</p>
        </div>
      </div>

      <div className="space-y-4">
        {activities.map((act) => {
          const Icon = act.icon;
          return (
            <div key={act.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex items-center justify-between hover:border-[#00E5FF]/40 transition-all">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20">
                  <Icon size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold">{act.action}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{act.detail}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400">{act.time}</span>
            </div>
          );
        })}
      </div>

    </div>
  );
}