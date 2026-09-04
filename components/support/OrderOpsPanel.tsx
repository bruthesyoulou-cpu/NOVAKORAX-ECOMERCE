'use client';

import { useState } from 'react';
import { SupportTicket } from './types';
import { toast } from 'sonner';
import { supabase } from '@/utils/supabaseClient';
import { MapPin, Package, RefreshCw, Gift, ShieldAlert, CreditCard, Crosshair } from 'lucide-react';

export default function OrderOpsPanel({ ticket }: { ticket: SupportTicket }) {
  const [isReassigning, setIsReassigning] = useState(false);
  const [isRefunding, setIsRefunding] = useState(false);

  // Valeurs simulées pour la démo UI (car l'objet Order n'est pas passé)
  const orderMock = {
    id: ticket.order_id || 'ORD-9824',
    status: 'en_transit',
    payment: 'Wave (Payé)',
    amount: 45000,
    address: 'Point E, Rue 3, Dakar'
  };

  const handleReassign = async () => {
    setIsReassigning(true);
    try {
      const { data, error } = await supabase.rpc('support_reassign_courier', {
        p_order_id: orderMock.id
      });
      if (!error) {
        toast.success("🛵 Course réassignée avec succès au livreur le plus proche !");
      } else {
        toast.error("Erreur de réassignation");
      }
    } catch (err) {
      toast.error("Erreur RPC de réassignation");
    } finally {
      setIsReassigning(false);
    }
  };

  const handleGiveKarma = async () => {
    setIsRefunding(true);
    try {
      // Simulation appel RPC
      await new Promise(r => setTimeout(r, 800));
      toast.success("🎁 50 points Korax Karma crédités au client !");
    } catch (err) {
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <div className="w-80 shrink-0 bg-[#0A1F44]/50 border-l border-white/10 flex flex-col h-full overflow-y-auto">
      <div className="p-4 border-b border-white/10">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert size={16} className="text-[#FF7A00]" /> Opérations (Ops)
        </h3>
      </div>

      {/* Détails Commande */}
      <div className="p-4 space-y-4 border-b border-white/10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Package size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-400">Commande associée</p>
            <p className="text-sm font-bold text-white">{orderMock.id}</p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
            <span className="text-slate-400">Statut</span>
            <span className="text-[#00E5FF] font-bold">En transit</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
            <span className="text-slate-400 flex items-center gap-1"><CreditCard size={12}/> Paiement</span>
            <span className="text-emerald-400 font-bold">{orderMock.payment}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
            <span className="text-slate-400">Montant</span>
            <span className="text-white font-mono">{orderMock.amount} FCFA</span>
          </div>
        </div>
      </div>

      {/* Radar GPS Tracker (SVG 100% Safe) */}
      <div className="p-4 border-b border-white/10">
        <p className="text-xs font-bold text-white mb-3 flex items-center gap-1.5"><MapPin size={14} className="text-[#00E5FF]"/> Radar GPS Livreur</p>
        
        <div className="relative w-full h-40 rounded-xl bg-slate-900 border border-white/10 overflow-hidden group">
          {/* Grille Radar */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,229,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,229,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
          
          {/* Ligne de scan */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00E5FF]/20 to-transparent h-10 w-full animate-[scan_2s_ease-in-out_infinite]" />
          
          {/* Point central (Client) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_10px_white]" />
          </div>
          
          {/* Point Livreur (Mobile) */}
          <div className="absolute top-1/3 left-1/3 w-4 h-4 rounded-full bg-[#FF7A00] flex items-center justify-center animate-[pulse_1s_infinite] shadow-[0_0_15px_rgba(255,122,0,0.8)]">
            <Crosshair size={10} className="text-white" />
          </div>
          
          {/* Chemin tracé */}
          <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
            <path d="M 50 50 Q 80 80 150 75" fill="none" stroke="#FF7A00" strokeWidth="2" strokeDasharray="4 4" className="opacity-50" />
          </svg>

          <div className="absolute bottom-2 left-2 right-2 p-1.5 rounded-lg bg-black/60 backdrop-blur text-[9px] text-center text-[#00E5FF] font-mono border border-[#00E5FF]/30">
            LAT: 14.6937 • LNG: -17.4441 (Direct)
          </div>
        </div>
      </div>

      {/* Actions Rapides */}
      <div className="p-4 space-y-3 mt-auto">
        <button 
          onClick={handleReassign}
          disabled={isReassigning}
          className="w-full py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-500 text-xs font-bold uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={isReassigning ? 'animate-spin' : ''} />
          {isReassigning ? 'Réassignation...' : 'Réassigner Coursier'}
        </button>

        <button 
          onClick={handleGiveKarma}
          disabled={isRefunding}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs font-bold uppercase shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          <Gift size={14} />
          {isRefunding ? 'Traitement...' : 'Dédommager +50 Karma'}
        </button>
      </div>

    </div>
  );
}
