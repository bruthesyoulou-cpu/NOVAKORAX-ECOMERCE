'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Radio, Smartphone, FileBadge, Mail, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function FhtMultiChannelBroadcastAdmin() {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_impact_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
        
      if (!error && data) {
        setNotifications(data);
      }
    } catch (err) {}
  };

  const handleTestBroadcast = () => {
    toast.success("Simulation d'un envoi WhatsApp/Push réussi !");
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Contrôleur de diffusion */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-black/40 border border-indigo-500/30 flex flex-col items-center text-center space-y-3">
          <div className="p-3 bg-indigo-500/20 rounded-full text-indigo-400">
            <Smartphone size={24} />
          </div>
          <div>
            <h5 className="font-bold text-white text-sm">Push In-App</h5>
            <p className="text-[10px] text-slate-400">Confettis & Notification Push native.</p>
          </div>
        </div>
        
        <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/30 flex flex-col items-center text-center space-y-3">
          <div className="p-3 bg-emerald-500/20 rounded-full text-emerald-400">
            <Mail size={24} />
          </div>
          <div>
            <h5 className="font-bold text-white text-sm">WhatsApp API</h5>
            <p className="text-[10px] text-slate-400">Photos de terrain envoyées aux numéros validés.</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/30 flex flex-col items-center text-center space-y-3">
          <div className="p-3 bg-amber-500/20 rounded-full text-amber-400">
            <FileBadge size={24} />
          </div>
          <div>
            <h5 className="font-bold text-white text-sm">Diplôme Numérique</h5>
            <p className="text-[10px] text-slate-400">Généré sur le profil de l'utilisateur.</p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={handleTestBroadcast}
          className="px-8 py-3 rounded-full bg-indigo-600 text-white font-black text-xs uppercase tracking-wider hover:bg-indigo-500 transition-all shadow-[0_0_20px_rgba(79,70,229,0.4)] flex items-center gap-2"
        >
          <Radio size={16} className="animate-pulse" /> Lancer un Test de Diffusion Omnicanal
        </button>
      </div>

      {/* Flux d'alertes personnalisées */}
      <div className="space-y-4 pt-4 border-t border-white/10">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Send size={16} /> Flux des Notifications Individuelles
        </h4>
        
        <div className="space-y-3">
          {notifications.map(n => (
            <div key={n.id} className="p-4 rounded-xl bg-black/30 border border-white/5 flex justify-between items-center">
              <div>
                <h5 className="text-sm font-bold text-white">{n.title}</h5>
                <p className="text-[11px] text-slate-400 mt-0.5">{n.message}</p>
                <div className="text-[9px] text-slate-500 font-mono mt-1">Cible ID: {n.user_id}</div>
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-bold ${n.is_read ? 'bg-slate-500/20 text-slate-400' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'}`}>
                {n.is_read ? 'Lue' : 'Non lue'}
              </span>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="p-8 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-sm">
              Aucune notification envoyée.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
