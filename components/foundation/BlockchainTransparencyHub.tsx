'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Database, Copy, CheckCircle2, Search, Cpu } from 'lucide-react';

type BlockchainTransparencyHubProps = {
  isDarkMode: boolean;
};

type DonationRecord = {
  txHash: string;
  donor: string;
  amount: string;
  cause: string;
  timestamp: string;
  blockNumber: number;
  status: 'Confirmé' | 'Validé par l\'IA' | 'Ancré sur la chaîne';
};

export default function BlockchainTransparencyHub({ isDarkMode }: BlockchainTransparencyHubProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const [records] = useState<DonationRecord[]>([
    {
      txHash: '0x4f8a9b2c3d1e5f67890abcdef1234567890abcdef1234567890abcdef12345678',
      donor: 'Malonga Y. (Anonymisé)',
      amount: '50,000 FCFA',
      cause: 'Campagne Rentrée Scolaire FHT',
      timestamp: '2026-07-27 14:32:10',
      blockNumber: 18492041,
      status: 'Ancré sur la chaîne'
    },
    {
      txHash: '0x9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d',
      donor: 'Dominique K.',
      amount: '25,000 FCFA',
      cause: 'Distribution de Vivres - Brazzaville',
      timestamp: '2026-07-26 09:15:42',
      blockNumber: 18489102,
      status: 'Confirmé'
    }
  ]);

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    toast.success("📋 Hash de transaction copié dans le presse-papier !");
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const filteredRecords = records.filter(rec => 
    rec.txHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.cause.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.donor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#00E5FF]/25 to-purple-500/25 text-[#00E5FF] border border-[#00E5FF]/40">
            <Database size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black uppercase tracking-wider">Traçabilité Blockchain FHT</h3>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 uppercase border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck size={12} /> Public & Immuable ⛓️
              </span>
            </div>
            <p className="text-xs text-slate-400">Chaque don solidaire est haché et enregistré sur un registre décentralisé pour une transparence totale.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#00E5FF] bg-black/40 px-3.5 py-2 rounded-xl border border-white/10">
          <Cpu size={14} className="animate-pulse" /> Réseau FHT-Chain : 100% Vérifiable
        </div>
      </div>

      {/* Barre de Recherche de Transaction */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search size={16} />
        </span>
        <input 
          type="text"
          placeholder="Rechercher par hash de transaction (0x...), donateur ou cause solidaire..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-400 outline-none focus:border-[#00E5FF] transition-all font-mono"
        />
      </div>

      {/* Liste des enregistrements sur la blockchain */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Registre des Blocs ({filteredRecords.length} Transactions)</h4>
        
        <div className="space-y-3">
          {filteredRecords.map((rec) => (
            <div key={rec.txHash} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 px-2.5 py-1 rounded-lg border border-[#00E5FF]/20">
                    Bloc #{rec.blockNumber}
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">{rec.cause}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {rec.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Donateur / Source</span>
                  <span className="font-medium text-white">{rec.donor}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Montant Traçable</span>
                  <span className="font-bold text-amber-400 font-mono">{rec.amount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Horodatage UTC</span>
                  <span className="text-slate-300 font-mono text-[11px]">{rec.timestamp}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="text-[10px] text-slate-400 uppercase font-bold shrink-0">Hash TX:</span>
                  <span className="text-[10px] font-mono text-slate-300 truncate max-w-[220px] sm:max-w-md">{rec.txHash}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button 
                    onClick={() => handleCopyHash(rec.txHash)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs cursor-pointer transition-all"
                    title="Copier le Hash"
                  >
                    {copiedHash === rec.txHash ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}