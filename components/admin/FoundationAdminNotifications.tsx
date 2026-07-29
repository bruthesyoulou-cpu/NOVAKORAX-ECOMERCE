'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, PlusCircle, Send, Trash2, Radio, ShieldCheck, Heart } from 'lucide-react';

type FoundationAdminNotificationsProps = {
  isDarkMode: boolean;
};

type AdminImpactNotification = {
  id: string;
  title: string;
  description: string;
  type: 'donation' | 'blockchain' | 'gamification' | 'campaign';
  timestamp: string;
};

export default function FoundationAdminNotifications({ isDarkMode }: FoundationAdminNotificationsProps) {
  const [notifications, setNotifications] = useState<AdminImpactNotification[]>([
    {
      id: '1',
      title: 'Nouveau Don Enregistré ! 💖',
      description: 'Un don de 50,000 FCFA a été validé pour la Campagne Rentrée Scolaire FHT.',
      type: 'donation',
      timestamp: '2026-07-27 14:32:10',
    },
    {
      id: '2',
      title: 'Bloc Blockchain Sécurisé ⛓️',
      description: 'Le bloc #18492041 a été validé et ancré de manière transparente sur le registre FHT.',
      type: 'blockchain',
      timestamp: '2026-07-27 12:15:00',
    },
  ]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'donation' | 'blockchain' | 'gamification' | 'campaign'>('campaign');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error("Veuillez remplir le titre et la description de l'alerte !");
      return;
    }

    const newNotif: AdminImpactNotification = {
      id: Date.now().toString(),
      title,
      description,
      type,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setNotifications([newNotif, ...notifications]);
    setTitle('');
    setDescription('');
    toast.success("📡 Alerte d'impact diffusée avec succès à la communauté !");
  };

  const handleDelete = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
    toast.info("Notification supprimée du flux.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête Admin Notifications */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Bell size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Administration Notifications d'Impact</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase border border-[#00E5FF]/30">
                Mode Admin Master 🔐
              </span>
            </div>
            <p className="text-xs text-slate-400">Diffusez des alertes en temps réel et gérez le flux des notifications solidaires.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-3.5 py-2 rounded-xl border border-[#00E5FF]/30">
          <Radio size={14} className="animate-pulse" /> Canal de Diffusion Actif
        </div>
      </div>

      {/* Formulaire de Diffusion */}
      <form onSubmit={handleBroadcast} className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PlusCircle size={16} /> Diffuser une Alerte Solidaire
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input 
            type="text"
            placeholder="Titre de l'alerte (ex: Nouvelle Campagne)..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          >
            <option value="campaign" className="bg-slate-900">Campagne Solidaire</option>
            <option value="donation" className="bg-slate-900">Nouveau Don</option>
            <option value="blockchain" className="bg-slate-900">Blockchain / Sécurité</option>
            <option value="gamification" className="bg-slate-900">Gamification / XP</option>
          </select>
        </div>

        <textarea 
          placeholder="Description détaillée de l'événement..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] resize-none"
        />

        <button 
          type="submit"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <Send size={16} /> Diffuser l'Alerte en Live
        </button>
      </form>

      {/* Liste des Notifications Diffusées */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Flux des Alertes Actives ({notifications.length})</h4>
        
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div key={notif.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[9px] font-mono bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 uppercase">
                    {notif.type}
                  </span>
                  <h5 className="text-xs font-bold text-white">{notif.title}</h5>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{notif.description}</p>
                <span className="text-[10px] text-slate-400 font-mono block">{notif.timestamp}</span>
              </div>

              <button 
                onClick={() => handleDelete(notif.id)}
                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all shrink-0"
                title="Supprimer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}