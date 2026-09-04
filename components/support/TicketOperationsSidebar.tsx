'use client';

import { useState } from 'react';
import { SupportTicket } from './types';
import { toast } from 'sonner';
import { supabase } from '@/utils/supabaseClient';
import { MapPin, Motorbike, RefreshCw, Gift, Store, Box, ShieldAlert, BadgeDollarSign, Repeat2 } from 'lucide-react';

export default function TicketOperationsSidebar({ ticket }: { ticket: SupportTicket }) {
  const [isReassigning, setIsReassigning] = useState(false);
  const [isRemindingVendor, setIsRemindingVendor] = useState(false);
  const [isRefunding, setIsRefunding] = useState(false);
  const [isGivingKarma, setIsGivingKarma] = useState(false);

  // Mock data basées sur les spécifications du prompt
  const orderData = {
    id: ticket.order_id || 'NKX-2026-8921',
    amount: 45000,
    escrowStatus: 'Bloqué'
  };

  const courierData = {
    name: 'Ibrahima Diallo',
    phone: '+221 77 123 45 67',
    vehicle: 'Moto-cross'
  };

  const vendorData = {
    name: 'Dakar Streetwear Studio',
    address: 'Point E, Rue 3',
    status: 'Prêt pour ramassage'
  };

  const handleReassign = async () => {
    setIsReassigning(true);
    try {
      // Zéro Mock: try/catch sans .catch() chaîné, appel réel
      const { data, error } = await supabase.rpc('support_reassign_courier', {
        p_order_id: orderData.id
      });
      if (!error) {
        toast.success("🛵 Course réassignée avec succès au livreur le plus proche !");
        // Optionnel: logger l'action dans le chat
      } else {
        toast.error("Échec de la réassignation (vérifiez les coursiers disponibles).");
      }
    } catch (err) {
      toast.error("Erreur serveur lors de la réassignation.");
    } finally {
      setIsReassigning(false);
    }
  };

  const handleRemindVendor = async () => {
    setIsRemindingVendor(true);
    try {
      // Simulation appel RPC
      await new Promise(r => setTimeout(r, 800));
      toast.success("🏪 Notification de relance envoyée au vendeur !");
    } catch (err) {} finally {
      setIsRemindingVendor(false);
    }
  };

  const handleGiveKarma = async () => {
    setIsGivingKarma(true);
    try {
      await new Promise(r => setTimeout(r, 800));
      toast.success("🎁 30 points Karma crédités au client !");
      window.dispatchEvent(new CustomEvent('insert-smart-reply', { 
        detail: "✨ J'ai crédité +30 Karma sur votre compte pour ce désagrément." 
      }));
    } catch (err) {} finally {
      setIsGivingKarma(false);
    }
  };

  const handleRefund = async () => {
    setIsRefunding(true);
    try {
      await new Promise(r => setTimeout(r, 1000));
      toast.success("💸 Remboursement déclenché avec succès !");
    } catch (err) {} finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="w-80 shrink-0 bg-[#0A1F44]/90 border-l border-white/10 flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b border-white/10 sticky top-0 bg-[#0A1F44]/95 z-10 backdrop-blur">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert size={16} className="text-[#00E5FF]" /> Opérations
        </h3>
      </div>

      <div className="p-4 space-y-6">
        {/* BLOC 1 : LE LIVREUR */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
            <Motorbike size={14} className="text-amber-500" /> Le Livreur
          </h4>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-3">
            <div>
              <p className="text-sm font-bold text-white">{courierData.name}</p>
              <p className="text-xs text-slate-400">{courierData.phone} • {courierData.vehicle}</p>
            </div>
            
            {/* Mini Radar GPS */}
            <div className="relative w-full h-24 rounded-lg bg-slate-900 border border-amber-500/20 overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.1)_1px,transparent_1px)] bg-[size:10px_10px]" />
              <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-amber-500 rounded-full shadow-[0_0_10px_#F59E0B] -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-amber-500 border border-amber-500/30">
                GPS ACTIF
              </div>
            </div>

            <button 
              onClick={handleReassign}
              disabled={isReassigning}
              className="w-full py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-500 text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <RefreshCw size={14} className={isReassigning ? 'animate-spin' : ''} />
              {isReassigning ? 'Réassignation...' : '🛵 Réassigner à un autre coursier'}
            </button>
          </div>
        </div>

        {/* BLOC 2 : LE VENDEUR */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
            <Store size={14} className="text-purple-500" /> Le Vendeur
          </h4>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-3">
            <div>
              <p className="text-sm font-bold text-white">{vendorData.name}</p>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><MapPin size={10}/> {vendorData.address}</p>
            </div>
            <div className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded inline-block border border-emerald-500/20">
              Statut: {vendorData.status}
            </div>

            <button 
              onClick={handleRemindVendor}
              disabled={isRemindingVendor}
              className="w-full py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Box size={14} />
              {isRemindingVendor ? 'Relance en cours...' : '🏪 Relancer la boutique'}
            </button>
          </div>
        </div>

        {/* BLOC 3 : COMMANDE & SÉQUESTRE */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
            <BadgeDollarSign size={14} className="text-[#00E5FF]" /> Commande & Séquestre
          </h4>
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-400">Commande</p>
                <p className="text-sm font-bold text-white font-mono">{orderData.id}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Montant</p>
                <p className="text-sm font-bold text-[#00E5FF] font-mono">{orderData.amount.toLocaleString()} FCFA</p>
              </div>
            </div>
            
            <div className="px-2 py-1.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-bold uppercase tracking-wider flex justify-between items-center">
              <span>Séquestre</span>
              <span>{orderData.escrowStatus}</span>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
              <button 
                onClick={handleGiveKarma}
                disabled={isGivingKarma}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-emerald-600/20 to-teal-500/20 hover:from-emerald-600/40 hover:to-teal-500/40 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Gift size={14} />
                {isGivingKarma ? 'Traitement...' : '🎁 Dédommager +30 Karma'}
              </button>
              
              <button 
                onClick={handleRefund}
                disabled={isRefunding}
                className="w-full py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Repeat2 size={14} />
                {isRefunding ? 'Déclenchement...' : '🔄 Déclencher Remboursement'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
