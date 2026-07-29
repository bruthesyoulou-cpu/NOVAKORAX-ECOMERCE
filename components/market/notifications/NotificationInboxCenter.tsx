'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, Mail, ShoppingBag, Star, Users, ShieldCheck, Sparkles, Trash2, CheckCircle2, MessageSquare, Filter, Reply } from 'lucide-react';
import { securityService } from '@/components/admin/ai-master/aiMasterSecurityService';

type NotificationInboxCenterProps = {
  isDarkMode: boolean;
  userRole?: 'client' | 'vendor' | 'admin';
};

type NotificationItem = {
  id: string;
  type: 'order' | 'promo' | 'message' | 'follower' | 'review';
  title: string;
  content: string;
  time: string;
  read: boolean;
  sender?: string;
};

export default function NotificationInboxCenter({ isDarkMode, userRole = 'client' }: NotificationInboxCenterProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'orders' | 'promos' | 'messages' | 'social'>('all');
  const [replyText, setReplyText] = useState('');
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);

  // Données simulées selon le rôle
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    userRole === 'client' ? [
      { id: '1', type: 'order', title: 'Confirmation de commande #FHT-9821', content: 'Votre Veste Cyberpunk Collector est en cours de préparation.', time: 'Il y a 10 min', read: false },
      { id: '2', type: 'promo', title: 'Flash Drop Novakorax Official', content: '-20% sur toute la collection streetwear pour les abonnés VIP.', time: 'Il y a 1 heure', read: false },
      { id: '3', type: 'message', title: 'Réponse du Vendeur Principal', content: 'Bonjour ! Votre colis sera expédié via notre livreur partenaire demain matin.', time: 'Il y a 3 heures', read: true, sender: 'Novakorax Flagship' },
    ] : [
      { id: '1', type: 'follower', title: 'Nouvel abonné VIP 👑', content: 'Malonga Youlou a rejoint votre cercle de fidèles.', time: 'Il y a 5 min', read: false },
      { id: '2', type: 'review', title: 'Nouvel avis 5 étoiles ⭐', content: 'Un client a laissé la note maximale sur votre produit phare.', time: 'Il y a 30 min', read: false },
      { id: '3', type: 'order', title: 'Nouvelle commande reçue !', content: 'Commande #FHT-9942 d’un montant de 45 000 FCFA validée.', time: 'Il y a 2 heures', read: true },
    ]
  );

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    toast.success("Notification marquée comme lue.");
  };

  const handleDelete = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
    toast.info("Notification supprimée de la boîte de réception.");
  };

  const handleReplySubmit = (id: string) => {
    if (!replyText.trim()) {
      toast.error("Veuillez saisir une réponse !");
      return;
    }
    securityService.logAction(`Réponse envoyée depuis la boîte de réception (${userRole})`, 'Market Ecosystem', 'INFO');
    toast.success("💬 Réponse transmise avec succès !");
    setReplyText('');
    setSelectedMsgId(null);
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'orders') return n.type === 'order';
    if (activeTab === 'promos') return n.type === 'promo';
    if (activeTab === 'messages') return n.type === 'message' || n.type === 'review';
    if (activeTab === 'social') return n.type === 'follower';
    return true;
  });

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/95 border-cyan-500/30 text-white' : 'bg-white border-slate-300 text-slate-900'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Bell size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider">Boîte de Réception – Notifications & Messages</h3>
            <p className="text-xs text-slate-400">
              {userRole === 'client' ? 'Suivez vos commandes, messages et exclusivités en temps réel.' : 'Pilotez vos ventes, avis clients et abonnés en direct.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
            <Sparkles size={12} /> IA Market & Master Filtrées
          </span>
        </div>
      </div>

      {/* Filtres de navigation */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-black/30 border border-white/10">
        <button onClick={() => setActiveTab('all')} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === 'all' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>Tout ({notifications.length})</button>
        <button onClick={() => setActiveTab('orders')} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === 'orders' ? 'bg-orange-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>Commandes</button>
        <button onClick={() => setActiveTab('promos')} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === 'promos' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>Promos & Drops</button>
        <button onClick={() => setActiveTab('messages')} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === 'messages' ? 'bg-purple-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>Messages & Avis</button>
        {userRole === 'vendor' && (
          <button onClick={() => setActiveTab('social')} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === 'social' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}>Abonnés</button>
        )}
      </div>

      {/* Liste des notifications */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs italic bg-black/20 rounded-2xl border border-white/10">
            Aucune notification dans cette catégorie pour le moment.
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div key={notif.id} className={`p-4 rounded-2xl border transition-all ${notif.read ? 'bg-black/20 border-white/10 opacity-75' : 'bg-black/40 border-cyan-500/40 shadow-[0_0_15px_rgba(0,229,255,0.1)]'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!notif.read && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>}
                    <h4 className="text-xs font-bold uppercase text-white">{notif.title}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">• {notif.time}</span>
                  </div>
                  <p className="text-xs text-slate-300">{notif.content}</p>
                </div>

                <div className="flex items-center gap-2">
                  {!notif.read && (
                    <button onClick={() => handleMarkAsRead(notif.id)} title="Marquer comme lu" className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 cursor-pointer">
                      <CheckCircle2 size={16} />
                    </button>
                  )}
                  <button onClick={() => handleDelete(notif.id)} title="Supprimer" className="p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Option de réponse rapide pour les messages */}
              {(notif.type === 'message' || notif.type === 'review') && (
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
                  {selectedMsgId === notif.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Écrire votre réponse..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-cyan-500"
                      />
                      <button onClick={() => handleReplySubmit(notif.id)} className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase cursor-pointer">Envoyer</button>
                    </div>
                  ) : (
                    <button onClick={() => setSelectedMsgId(notif.id)} className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-400 hover:underline cursor-pointer w-fit">
                      <Reply size={14} /> Répondre directement
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}