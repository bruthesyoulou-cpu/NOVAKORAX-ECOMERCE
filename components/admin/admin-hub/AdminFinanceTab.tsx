'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CreditCard, DollarSign, AlertCircle, ShieldAlert, CheckCircle2, ArrowLeft, RefreshCcw, Sparkles, Lock, Unlock } from 'lucide-react';

type AdminFinanceTabProps = {
  isDarkMode: boolean;
};

export default function AdminFinanceTab({ isDarkMode }: AdminFinanceTabProps) {
  // Liste des transactions et litiges financiers
  const [transactions, setTransactions] = useState([
    { id: 'TRX-9482', user: 'Bruthes Myguel', amount: '1,250.00 €', type: 'Vente Store', status: 'Sécurisé', dispute: false, route: '/admin/finance/trx-9482' },
    { id: 'TRX-9483', user: 'Dominique Kathleen', amount: '450.00 €', type: 'Paiement VIP', status: 'Validé', dispute: false, route: '/admin/finance/trx-9483' },
    { id: 'TRX-9484', user: 'Jean Dupont', amount: '890.00 €', type: 'Marketplace', status: 'Gelé / Litige', dispute: true, route: '/admin/finance/trx-9484' },
    { id: 'TRX-9485', user: 'Fatou Diallo', amount: '320.00 €', type: 'Commande Standard', status: 'En attente', dispute: false, route: '/admin/finance/trx-9485' },
  ]);

  const [selectedTrx, setSelectedTrx] = useState<any | null>(null);
  const [actionReason, setActionReason] = useState<string>('');

  const handleResolveDispute = (trxId: string, action: 'release' | 'refund') => {
    setTransactions(transactions.map(t => t.id === trxId ? { ...t, status: action === 'release' ? 'Fonds Libérés' : 'Remboursé', dispute: false } : t));
    toast.success(`Transaction ${trxId} traitée avec succès (${action === 'release' ? 'Libération' : 'Remboursement'}). Route: /admin/finance/${trxId}/resolve`);
    setSelectedTrx(null);
    setActionReason('');
  };

  return (
    <div className="space-y-6">
      
      {selectedTrx ? (
        // VUE DE GESTION D'UN LITIGE FINANCIER SPÉCIFIQUE
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl ${
          isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setSelectedTrx(null); setActionReason(''); }}
                className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:bg-orange-500/10 transition-all cursor-pointer"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                  <ShieldAlert size={20} /> Gestion du Litige Financier : {selectedTrx.id}
                </h3>
                <p className="text-xs text-slate-400 font-mono">Client : {selectedTrx.user} | Montant : {selectedTrx.amount}</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Route API : {selectedTrx.route}
            </span>
          </div>

          {/* Alerte IA KATH Finance */}
          <div className="p-4 rounded-2xl border border-purple-500/40 bg-purple-500/10 flex items-start gap-3 text-purple-200">
            <Sparkles size={20} className="shrink-0 mt-0.5 text-purple-400 animate-pulse" />
            <div className="text-xs space-y-1">
              <p className="font-bold uppercase tracking-wider">Analyse IA KATH Finance :</p>
              <p>Cette transaction présente un signal de contestation de livraison. Recommandation : vérifier le suivi logistique avant de valider le remboursement ou la libération des fonds.</p>
            </div>
          </div>

          <div className="space-y-4 p-5 rounded-2xl border border-white/10 bg-black/30">
            <h4 className="text-xs font-bold text-[#FF7A00] uppercase tracking-wider">Actions de résolution administrative</h4>
            <textarea
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              className="w-full h-24 p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              placeholder="Saisir le motif de la décision (journalisé)..."
            />
            <div className="flex justify-end gap-3 flex-wrap">
              <button
                onClick={() => handleResolveDispute(selectedTrx.id, 'release')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-emerald-400 transition-all"
              >
                <Unlock size={14} /> Libérer les fonds (Vendeur)
              </button>
              <button
                onClick={() => handleResolveDispute(selectedTrx.id, 'refund')}
                className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-red-400 transition-all"
              >
                <Lock size={14} /> Rembourser l'acheteur
              </button>
            </div>
          </div>
        </div>
      ) : (
        // VUE GLOBALE DES FINANCES ET LITIGES
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-xl ${
          isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
        }`}>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <CreditCard size={20} /> Finances & Gestion des Litiges
              </h3>
              <p className="text-xs text-slate-400 mt-1">Supervisez les flux monétaires, débloquez les séquestres et résolvez les litiges acheteurs/vendeurs.</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
              Passerelle Sécurisée Active
            </span>
          </div>

          <div className="space-y-3">
            {transactions.map((trx) => (
              <div key={trx.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold font-mono text-[#FF7A00]">{trx.id}</h4>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/10 text-slate-300">
                      {trx.type}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      trx.dispute ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {trx.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Client : <span className="text-white font-semibold">{trx.user}</span> | Montant : <span className="text-cyan-400 font-bold">{trx.amount}</span></p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedTrx(trx);
                      toast.success(`Ouverture du dossier financier ${trx.id}`);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-md ${
                      trx.dispute 
                        ? 'bg-red-500 text-white hover:bg-red-400' 
                        : 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 hover:opacity-90'
                    }`}
                  >
                    <DollarSign size={14} /> {trx.dispute ? 'Traiter le Litige' : 'Voir Transaction'}
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}