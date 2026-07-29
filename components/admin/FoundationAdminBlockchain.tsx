'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Database, PlusCircle, CheckCircle2, Search, Cpu, Trash2 } from 'lucide-react';

type FoundationAdminBlockchainProps = {
  isDarkMode: boolean;
};

type AdminDonationRecord = {
  id: string;
  txHash: string;
  donor: string;
  amount: string;
  cause: string;
  timestamp: string;
  blockNumber: number;
  status: 'Confirmé' | 'Validé par l\'IA' | 'Ancré sur la chaîne';
};

export default function FoundationAdminBlockchain({ isDarkMode }: FoundationAdminBlockchainProps) {
  const [records, setRecords] = useState<AdminDonationRecord[]>([
    {
      id: '1',
      txHash: '0x4f8a9b2c3d1e5f67890abcdef1234567890abcdef1234567890abcdef12345678',
      donor: 'Malonga Y. (Anonymisé)',
      amount: '50,000 FCFA',
      cause: 'Campagne Rentrée Scolaire FHT',
      timestamp: '2026-07-27 14:32:10',
      blockNumber: 18492041,
      status: 'Ancré sur la chaîne'
    },
    {
      id: '2',
      txHash: '0x9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d',
      donor: 'Dominique K.',
      amount: '25,000 FCFA',
      cause: 'Distribution de Vivres - Brazzaville',
      timestamp: '2026-07-26 09:15:42',
      blockNumber: 18489102,
      status: 'Confirmé'
    }
  ]);

  const [newDonor, setNewDonor] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCause, setNewCause] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDonor || !newAmount || !newCause) {
      toast.error("Veuillez remplir tous les champs du don !");
      return;
    }

    const randomHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const newRecord: AdminDonationRecord = {
      id: Date.now().toString(),
      txHash: randomHash,
      donor: newDonor,
      amount: newAmount,
      cause: newCause,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      blockNumber: 18492040 + records.length + 1,
      status: 'Ancré sur la chaîne'
    };

    setRecords([newRecord, ...records]);
    setNewDonor('');
    setNewAmount('');
    setNewCause('');
    toast.success("⛓️ Nouveau bloc miné et enregistré sur la blockchain FHT !");
  };

  const handleDeleteRecord = (id: string) => {
    setRecords(records.filter(r => r.id !== id));
    toast.info("Bloc supprimé du registre local.");
  };

  const filteredRecords = records.filter(rec => 
    rec.txHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.cause.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.donor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#071630] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
            <Database size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Administration Blockchain FHT</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] uppercase border border-[#00E5FF]/30">
                Mode Admin Master 🔐
              </span>
            </div>
            <p className="text-xs text-slate-400">Gérez, auditez et minez les blocs de transactions solidaires de la fondation.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3.5 py-2 rounded-xl border border-emerald-500/30">
          <Cpu size={14} className="animate-pulse" /> Nœud Validateur Actif
        </div>
      </div>

      {/* Formulaire d'ajout manuel d'un bloc de don */}
      <form onSubmit={handleAddBlock} className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PlusCircle size={16} /> Miner un nouveau bloc de don
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input 
            type="text"
            placeholder="Nom du donateur (ex: Anonyme)..."
            value={newDonor}
            onChange={(e) => setNewDonor(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
          <input 
            type="text"
            placeholder="Montant (ex: 25,000 FCFA)..."
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
          <input 
            type="text"
            placeholder="Cause solidaire (ex: Aide médicale)..."
            value={newCause}
            onChange={(e) => setNewCause(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
        </div>

        <button 
          type="submit"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <ShieldCheck size={16} /> Valider & Ancrer sur la Chaîne
        </button>
      </form>

      {/* Barre de recherche admin */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search size={16} />
        </span>
        <input 
          type="text"
          placeholder="Filtrer les blocs enregistrés..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-400 outline-none focus:border-[#00E5FF] font-mono"
        />
      </div>

      {/* Liste des blocs gérés */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Registre Global ({filteredRecords.length} Blocs)</h4>
        
        <div className="space-y-3">
          {filteredRecords.map((rec) => (
            <div key={rec.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-2.5 py-1 rounded-lg border border-[#00E5FF]/20">
                    Bloc #{rec.blockNumber}
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">{rec.cause}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {rec.status}
                  </span>
                  <button 
                    onClick={() => handleDeleteRecord(rec.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-all"
                    title="Supprimer ce bloc"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Donateur</span>
                  <span className="font-medium text-white">{rec.donor}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Montant</span>
                  <span className="font-bold text-amber-400 font-mono">{rec.amount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Horodatage</span>
                  <span className="text-slate-300 font-mono text-[11px]">{rec.timestamp}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 uppercase font-bold shrink-0">Hash TX:</span>
                <span className="text-[10px] font-mono text-slate-300 truncate max-w-md">{rec.txHash}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}