'use client';

import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  ShieldAlert, 
  AlertTriangle, 
  Bot, 
  Sparkles, 
  RefreshCw, 
  UserCheck, 
  CreditCard, 
  PhoneCall, 
  ShieldCheck, 
  ArrowRight,
  Clock,
  Database
} from 'lucide-react';
import { toast } from 'sonner';

export interface AiMasterNotification {
  id: string;
  category: string;
  sub_ai: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | string;
  message: string;
  workflow_status: string;
  status: 'pending' | 'resolved' | 'investigating' | string;
  details?: Record<string, any> | null;
  created_at: string;
  resolved_at?: string | null;
}

interface InterveneResolveModalProps {
  isOpen: boolean;
  onClose: () => void;
  notification: AiMasterNotification | null;
  onResolve: (notifId: string, actionNote: string) => Promise<void>;
  isDarkMode?: boolean;
}

export default function InterveneResolveModal({
  isOpen,
  onClose,
  notification,
  onResolve,
  isDarkMode = true
}: InterveneResolveModalProps) {
  const [selectedAction, setSelectedAction] = useState<string>('manual_approval');
  const [customNote, setCustomNote] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  if (!isOpen || !notification) return null;

  const handleApplyResolution = async () => {
    setIsProcessing(true);
    try {
      const actionLabels: Record<string, string> = {
        manual_approval: 'Approbation manuelle forcée',
        retry_payment: 'Relance sécurisée du paiement Wave/OM',
        contact_customer: 'Notification & Contact direct de l\'utilisateur',
        lift_lockout: 'Levée du blocage de sécurité'
      };
      const finalNote = customNote.trim() || actionLabels[selectedAction] || 'Résolu manuellement par Super Admin';
      await onResolve(notification.id, finalNote);
      onClose();
    } catch (err: any) {
      toast.error(`Erreur lors de la résolution : ${err?.message || 'Échec'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'critical':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase bg-red-500/20 text-red-400 border border-red-500/40 flex items-center gap-1">
            <ShieldAlert size={12} className="animate-pulse" /> Critique
          </span>
        );
      case 'high':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1">
            <AlertTriangle size={12} /> Élevé
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Moyen
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className={`w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
          isDarkMode 
            ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white shadow-cyan-950/50' 
            : 'bg-white border-slate-200 text-slate-900 shadow-xl'
        }`}
      >
        {/* En-tête de la Modale */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-lg">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black text-[#00E5FF] px-2 py-0.5 rounded bg-[#00E5FF]/10 border border-[#00E5FF]/30">
                  {notification.id}
                </span>
                {getSeverityBadge(notification.severity)}
              </div>
              <h3 className="text-base font-black text-white mt-1">
                Arbitrage & Résolution d'Alerte IA Master
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Corps de la Modale */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Bloc Diagnostic & Message */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5 text-purple-300 font-bold">
                <Bot size={14} /> {notification.sub_ai}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} /> {new Date(notification.created_at).toLocaleString('fr-FR')}
              </span>
            </div>
            <p className="text-sm font-bold text-white leading-relaxed">
              {notification.message}
            </p>
          </div>

          {/* Workflow & Tentative Autonome */}
          <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-cyan-300 font-bold uppercase tracking-wider text-[10px]">
              <Sparkles size={13} className="text-[#00E5FF]" /> Historique du Workflow Sous-IA
            </div>
            <p className="text-slate-300 leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5 font-mono">
              {notification.workflow_status}
            </p>
          </div>

          {/* Actions Possibles */}
          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-1.5">
              Sélectionnez la directive d'intervention :
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedAction('manual_approval')}
                className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  selectedAction === 'manual_approval'
                    ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
                }`}
              >
                <UserCheck size={18} className="text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Approuver Manuellement</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Valide l'opération et débloque le compte/la commande.</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('retry_payment')}
                className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  selectedAction === 'retry_payment'
                    ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
                }`}
              >
                <CreditCard size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Relancer le Paiement</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Déclenche un nouvel appel vers l'agrégateur Wave/OM.</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('contact_customer')}
                className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  selectedAction === 'contact_customer'
                    ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
                }`}
              >
                <PhoneCall size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Contacter le Client</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Transmet une notification push prioritaire par KATH.</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('lift_lockout')}
                className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  selectedAction === 'lift_lockout'
                    ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                    : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
                }`}
              >
                <ShieldCheck size={18} className="text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Lever le Verrouillage</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Réinitialise les tentatives et réactive la session.</div>
                </div>
              </button>
            </div>
          </div>

          {/* Note personnalisée facultative */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono text-slate-400">
              Note d'arbitrage Super Admin (enregistrée dans l'audit) :
            </label>
            <input
              type="text"
              placeholder="Ex: Identité vérifiée manuellement par téléphone, validation effectuée."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] outline-none"
            />
          </div>

        </div>

        {/* Pied de la Modale */}
        <div className="p-6 border-t border-white/10 flex items-center justify-between bg-white/[0.02] gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={handleApplyResolution}
            disabled={isProcessing}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Application...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                <span>Marquer comme Résolu & Débloquer</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
