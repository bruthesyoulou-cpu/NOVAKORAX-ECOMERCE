'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CreditCard, Award, Repeat, Wallet, Sparkles, Download, ArrowRight, ShieldCheck, AlertCircle, TrendingUp, DollarSign, PackageCheck } from 'lucide-react';
import { exportTransactionsToCSV, exportTransactionsToPDF, Transaction } from '@/lib/export/financialReports';
import { WebSocketHub } from '@/lib/realtime/websocketHub';

type PaymentFidelityHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  onNavigateToSection?: (sectionId: number) => void;
};

export default function PaymentFidelityHub({ isDarkMode, onBack, onNavigateToSection }: PaymentFidelityHubProps) {
  const [activeTab, setActiveTab] = useState<'transactions' | 'subscriptions' | 'fidelity' | 'methods' | 'vendor-finances'>('transactions');

  // États pour les méthodes de paiement
  const [paymentMethods, setPaymentMethods] = useState([
    { id: 1, type: 'Carte Bancaire', details: '•••• •••• •••• 4242 (Visa)', default: true },
    { id: 2, type: 'Mobile Money', details: '+221 77 123 45 67 (Orange/Wave)', default: false },
  ]);

  const dummyTransactions: Transaction[] = [
    { id: 'TX-94281', date: '2026-08-25', amount: 45000, currency: 'FCFA', type: 'purchase', gateway: 'wave', status: 'completed' },
    { id: 'TX-94282', date: '2026-08-26', amount: 18500, currency: 'FCFA', type: 'purchase', gateway: 'orange_money', status: 'completed' },
    { id: 'TX-94283', date: '2026-08-27', amount: 75000, currency: 'FCFA', type: 'withdrawal', gateway: 'card', status: 'failed' }
  ];

  const triggerCriticalAlert = async (type: string, message: string) => {
    // Émettre un événement immédiat vers le Super Admin pour chaque transaction suspecte
    const hub = WebSocketHub.getInstance();
    hub.joinChannel('drops', 'admin-critical-events', () => {});
    await hub.broadcast('drops', 'admin-critical-events', {
      severity: 'critical',
      category: type,
      message,
      timestamp: new Date().toISOString()
    });
    toast.error(`🚨 [Alerte Admin Émise] ${message}`);
  };

  const handleAddMethod = () => {
    toast.success("Ouverture du module d'ajout de moyen de paiement...");
  };

  const handleExport = (format: 'PDF' | 'CSV') => {
    if (format === 'CSV') {
      exportTransactionsToCSV(dummyTransactions);
      toast.success("Rapport financier CSV généré et téléchargé !");
    } else {
      exportTransactionsToPDF(dummyTransactions);
      toast.success("Rapport financier PDF généré et téléchargé !");
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/40 text-white' : 'bg-white/95 border-[#FF7A00]/40 text-slate-900'
    }`}>
      
      {/* En-tête du Hub */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-3">
            <CreditCard size={28} /> Paiement & Fidélité
          </h2>
          <p className="text-xs text-slate-400 mt-1">Gestion centralisée de vos transactions, abonnements, portefeuilles et avantages exclusifs.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport('CSV')}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download size={14} /> Export CSV
          </button>
          <button 
            onClick={() => handleExport('PDF')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={14} /> Export PDF
          </button>
          <button onClick={onBack} className="text-xs px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">Retour</button>
        </div>
      </div>

      {/* IA KATH - Insights & Notifications Intelligentes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-[#00E5FF]/5 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF]">
            <Sparkles size={22} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF]">Analyse IA KATH</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              "Tu dépenses plus le week-end en articles streetwear. Veux-tu activer un rappel de budget automatique ?"
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5 flex items-start gap-4">
          <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
            <AlertCircle size={22} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">Notification Intelligente</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Vos 150 points de fidélité du bonus de parrainage expirent dans 14 jours. Pensez à les utiliser !
            </p>
          </div>
        </div>
      </div>

      {/* Mode Vendeur : Suivi des revenus et commissions */}
      <div className="p-6 rounded-3xl border border-[#FF7A00]/40 bg-gradient-to-r from-[#FF7A00]/10 via-transparent to-transparent flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF7A00] font-bold">Mode Vendeur Actif</span>
          <h3 className="text-xl font-black">Revenus & Commissions du Mois</h3>
          <p className="text-xs text-slate-300">Total perçu via la marketplace Novakorax ce mois-ci.</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-[#00E5FF] font-mono">350,000 XOF</span>
          <p className="text-[10px] text-emerald-400 flex items-center justify-end gap-1 mt-1">
            <TrendingUp size={12} /> +18% par rapport au mois dernier
          </p>
        </div>
      </div>

      {/* Navigation par onglets internes */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'transactions', label: 'Transactions & Achats', icon: CreditCard },
          { id: 'subscriptions', label: 'Abonnements & Souscriptions', icon: Repeat },
          { id: 'fidelity', label: 'Fidélité & Récompenses', icon: Award },
          { id: 'methods', label: 'Méthodes de Paiement', icon: Wallet },
          { id: 'vendor-finances', label: 'Flux Vendeur & Commissions', icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenu des onglets */}
      <div className="space-y-6">
        
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">Historique Récent des Paiements</h3>
              {onNavigateToSection && (
                <button 
                  onClick={() => onNavigateToSection(3)}
                  className="text-xs text-[#00E5FF] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                >
                  <span>🔗 Voir dans le Hub Historique</span> <ArrowRight size={12} />
                </button>
              )}
            </div>
            
            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold">Abonnement Vendeur Pro (1 Mois)</h4>
                <p className="text-[10px] text-slate-400">24 Juil 2026 • Carte Visa • +150 pts fidélité</p>
              </div>
              <span className="font-mono font-bold text-emerald-400">-15,000 XOF</span>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold">Achat Hoodie Novakorax Édition Limitée</h4>
                <p className="text-[10px] text-slate-400">12 Juin 2026 • Mobile Money • +250 pts fidélité</p>
              </div>
              <span className="font-mono font-bold text-emerald-400">-25,000 XOF</span>
            </div>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">Abonnements Actifs</h3>
            <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex justify-between items-center">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-[#FF7A00]">Pass Vendeur Pro Trimestriel</h4>
                <p className="text-xs text-slate-300">Renouvellement automatique le 24 Août 2026</p>
              </div>
              <button 
                onClick={() => toast.info("Gestion du renouvellement d'abonnement...")}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                Gérer / Annuler
              </button>
            </div>
          </div>
        )}

        {activeTab === 'fidelity' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 rounded-2xl border border-amber-500/30 bg-amber-500/10">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">Niveau Actuel</span>
                <h3 className="text-2xl font-black text-amber-400">Membre Platine Elite</h3>
                <p className="text-xs text-slate-300">500 points cumulés • Avantages exclusifs débloqués</p>
              </div>
              <Award size={48} className="text-amber-400 opacity-80" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
                <h4 className="text-xs font-bold text-[#00E5FF]">Réduction Boutique Streetwear</h4>
                <p className="text-xs text-slate-300">-15% sur tous les articles avec vos points fidélité.</p>
              </div>
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
                <h4 className="text-xs font-bold text-[#FF7A00]">Livraison Express Gratuite</h4>
                <p className="text-xs text-slate-300">Offerte 3 fois par mois pour votre statut Platine.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'methods' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">Moyens de Paiement Enregistrés</h3>
              <button
                onClick={handleAddMethod}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                + Ajouter un moyen
              </button>
            </div>

            <div className="space-y-3">
              {paymentMethods.map((m) => (
                <div key={m.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <CreditCard size={20} className="text-[#00E5FF]" />
                    <div>
                      <h4 className="text-sm font-bold">{m.type}</h4>
                      <p className="text-xs text-slate-400 font-mono">{m.details}</p>
                    </div>
                  </div>
                  {m.default && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                      Par défaut
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vendor-finances' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF7A00]">Flux Financiers Vendeur & Commissions</h3>
              <button
                onClick={() => {
                  toast.success("Demande de virement des commissions envoyée au système bancaire.");
                  triggerCriticalAlert("Withdrawal", "Demande de retrait de fonds de commissions vendeur (297,500 XOF) initiée.");
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(255,122,0,0.3)]"
              >
                Demander un retrait
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Commissions perçues (85%)</span>
                <h3 className="text-lg font-bold text-emerald-400 font-mono">297,500 XOF</h3>
                <p className="text-[10px] text-slate-400">Net après prélèvement plateforme</p>
              </div>
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Frais Plateforme Novakorax (15%)</span>
                <h3 className="text-lg font-bold text-[#FF7A00] font-mono">52,500 XOF</h3>
                <p className="text-[10px] text-slate-400">Contribution maintenance & IA</p>
              </div>
              <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono">Statut des Abonnements</span>
                <h3 className="text-lg font-bold text-[#00E5FF] font-mono">À jour 🟢</h3>
                <p className="text-[10px] text-slate-400">Prochain prélèvement le 24 Août</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-white/10 bg-black/30 space-y-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <PackageCheck size={16} className="text-emerald-400" /> Dernières ventes validées par l'IA KATH
              </h4>
              <p className="text-xs text-slate-300">
                Toutes les transactions marchandes sont synchronisées avec le Hub Vendeur et journalisées dans l'Audit Admin.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* Liens transversaux vers les cartes reliées (Livraison, Support, Historique) */}
      <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3">
        {onNavigateToSection && (
          <>
            <button
              onClick={() => {
                onNavigateToSection(3);
                toast.info("Redirection vers le Hub Historique...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📜 Voir l'Historique global</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(6);
                toast.info("Redirection vers la Card Livraison...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>📍 Voir les Commandes & Livraisons</span> <ArrowRight size={12} />
            </button>

            <button
              onClick={() => {
                onNavigateToSection(5);
                toast.info("Redirection vers le Support...");
              }}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>🛟 Gérer un litige / Support</span> <ArrowRight size={12} />
            </button>
          </>
        )}
      </div>

    </div>
  );
}