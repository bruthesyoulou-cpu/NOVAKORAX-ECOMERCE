'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, ShieldAlert, Cpu, CheckCircle2, AlertTriangle, ArrowUpRight, Bot, Sparkles, RefreshCcw } from 'lucide-react';

type NotificationsControlProps = {
  isDarkMode: boolean;
};

export default function NotificationsControl({ isDarkMode }: NotificationsControlProps) {
  // Liste des notifications intelligentes centralisées par l'IA Master
  const [notifications, setNotifications] = useState([
    {
      id: 'NOTIF-01',
      category: 'Paiement & Fidélité',
      subAI: 'IA Paiement',
      severity: 'high',
      message: 'Transaction refusée pour Bruthes Myguel – vérifier la carte bancaire.',
      workflowStatus: 'IA Paiement a tenté une relance automatique (Échec) -> Escalade IA Master.',
      time: 'Il y a 5 min',
      resolved: false,
    },
    {
      id: 'NOTIF-02',
      category: 'Livraison',
      subAI: 'IA Livraison',
      severity: 'medium',
      message: 'Commande #452 bloquée – adresse non valide.',
      workflowStatus: 'IA Livraison en attente de validation manuelle administrateur.',
      time: 'Il y a 15 min',
      resolved: false,
    },
    {
      id: 'NOTIF-03',
      category: 'Support (Tickets)',
      subAI: 'IA Support',
      severity: 'high',
      message: 'Ticket #89 en attente depuis 48h – intervention requise.',
      workflowStatus: 'IA Support a proposé une FAQ (Refusé par l\'utilisateur) -> Escalade Admin.',
      time: 'Il y a 1 heure',
      resolved: false,
    },
    {
      id: 'NOTIF-04',
      category: 'Options Avancées (Sécurité)',
      subAI: 'IA Sécurité',
      severity: 'critical',
      message: 'Connexion suspecte détectée sur le compte Myguel – vérifier biométrie.',
      workflowStatus: 'IA Sécurité a verrouillé la session -> IA Master exige une validation humaine.',
      time: 'Il y a 2 heures',
      resolved: false,
    },
    {
      id: 'NOTIF-05',
      category: 'Activité',
      subAI: 'IA Activité',
      severity: 'medium',
      message: 'Activité en baisse de 30% cette semaine – analyser les causes.',
      workflowStatus: 'IA Activité a généré un rapport prédictif transmis à IA Master.',
      time: 'Il y a 3 heures',
      resolved: true,
    },
  ]);

  const handleResolveAlert = (id: string, category: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, resolved: true, workflowStatus: 'Résolu et validé par l’Administrateur via IA Master.' } : n));
    toast.success(`Alerte [${category}] traitée et clôturée avec succès !`);
  };

  const handleRunMasterDispatch = () => {
    toast.success("IA Master HEAVEN TERRENCE a analysé toutes les cards et redistribué les tâches aux sous-IA !");
  };

  return (
    <div className="space-y-6">
      
      {/* En-tête du Hub de Notifications Centralisées IA Master */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl ${
        isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <Bell size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                Centralisation IA Master : Notifications & Alertes Critiques
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Surveillance en temps réel des 5 cards principales, répartition par les sous-IA et escalade humaine.</p>
            </div>
          </div>

          <button
            onClick={handleRunMasterDispatch}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90 transition-all cursor-pointer"
          >
            <RefreshCcw size={14} /> Synchro IA Master
          </button>
        </div>

        {/* Alerte / Bannière de statut IA Master */}
        <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 flex items-center gap-3 text-cyan-200">
          <Sparkles size={20} className="shrink-0 text-cyan-400 animate-pulse" />
          <p className="text-xs">
            <strong className="text-white uppercase">Workflow Intelligent :</strong> Les sous-IA traitent les anomalies en autonomie. En cas d'échec, l'IA Master escalade l'alerte directement vers votre panneau admin pour intervention humaine.
          </p>
        </div>

        {/* Liste des Notifications par Card */}
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <ShieldAlert size={16} /> Flux des Alertes Critiques (5 Cards Principales)
          </h4>

          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                  notif.resolved 
                    ? 'border-white/5 bg-black/20 opacity-60' 
                    : notif.severity === 'critical'
                    ? 'border-red-500/50 bg-red-950/20 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                    : notif.severity === 'high'
                    ? 'border-amber-500/40 bg-amber-950/15'
                    : 'border-white/10 bg-black/30'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/10 text-slate-300">
                      {notif.id}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                      {notif.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                      <Bot size={10} /> {notif.subAI}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{notif.time}</span>
                  </div>

                  <p className="text-xs font-bold text-white flex items-center gap-2">
                    <AlertTriangle size={14} className={notif.severity === 'critical' ? 'text-red-400 animate-bounce' : 'text-amber-400'} />
                    {notif.message}
                  </p>

                  <p className="text-[11px] text-cyan-300/80 bg-black/40 px-3 py-1 rounded border border-white/5">
                    <strong>Workflow IA Master :</strong> {notif.workflowStatus}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {notif.resolved ? (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 size={14} /> Résolu
                    </span>
                  ) : (
                    <button
                      onClick={() => handleResolveAlert(notif.id, notif.category)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} /> Intervenir & Résoudre
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}