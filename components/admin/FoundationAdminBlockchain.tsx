'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  Database, 
  PlusCircle, 
  Search, 
  Cpu, 
  Trash2, 
  Layers, 
  RefreshCw,
  Coins
} from 'lucide-react';

type FoundationAdminBlockchainProps = {
  isDarkMode: boolean;
};

export default function FoundationAdminBlockchain({ isDarkMode }: FoundationAdminBlockchainProps) {
  const [blocks, setBlocks] = useState<any[]>([]);
  const [bufferDonations, setBufferDonations] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rollingUp, setRollingUp] = useState(false);

  // Form states
  const [newDonor, setNewDonor] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch blocks
      const { data: blocksData, error: bError } = await supabase
        .from('fht_blockchain_blocks')
        .select('*')
        .order('block_index', { ascending: false });
      if (bError) throw bError;
      setBlocks(blocksData || []);

      // 2. Fetch buffer
      const { data: bufferData, error: bufError } = await supabase
        .from('fht_donations_buffer')
        .select('*')
        .order('created_at', { ascending: false });
      if (bufError) throw bufError;
      setBufferDonations(bufferData || []);

      // 3. Fetch projects
      const { data: projData, error: pError } = await supabase
        .from('fht_projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (pError) throw pError;
      setProjects(projData || []);
      if (projData && projData.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projData[0].id);
      }

    } catch (err: any) {
      console.error(err);
      toast.error("Erreur d'initialisation: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddDonationToBuffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDonor || !newAmount || !selectedProjectId) {
      toast.error("Veuillez remplir tous les champs du don !");
      return;
    }
    const amt = Number(newAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Veuillez saisir un montant numérique valide supérieur à 0 !");
      return;
    }

    try {
      const { error } = await supabase
        .from('fht_donations_buffer')
        .insert({
          donor_name: newDonor,
          amount: amt,
          project_id: selectedProjectId
        });

      if (error) throw error;

      toast.success("⛓️ Transaction ajoutée au buffer de dons FHT avec succès !");
      setNewDonor('');
      setNewAmount('');
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error("Erreur lors de l'ajout: " + err.message);
    }
  };

  const handleTriggerRollup = async () => {
    if (bufferDonations.length === 0) {
      toast.info("Le buffer est vide. Aucun don à sceller.");
      return;
    }

    try {
      setRollingUp(true);
      toast.loading("Calcul du Merkle Tree & Ancrage du bloc...", { id: 'admin-rollup' });

      const { data, error } = await supabase.functions.invoke('fht-block-rollup');

      if (error) throw error;
      if (data && data.success === false) throw new Error(data.error || 'Erreur inconnue');

      toast.success(`⛓️ Bloc #${data.blockIndex} miné ! ${data.transactionsSealed} dons scellés.`, { id: 'admin-rollup' });
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error("Échec du rollup: " + err.message, { id: 'admin-rollup' });
    } finally {
      setRollingUp(false);
    }
  };

  const handleDeleteFromBuffer = async (id: string) => {
    try {
      const { error } = await supabase
        .from('fht_donations_buffer')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.info("Don supprimé du buffer.");
      fetchData();
    } catch (err: any) {
      toast.error("Erreur de suppression: " + err.message);
    }
  };

  const filteredBlocks = blocks.filter(block => {
    const searchLower = searchQuery.toLowerCase();
    const matchesHash = block.block_hash.toLowerCase().includes(searchLower) || block.merkle_root.toLowerCase().includes(searchLower);
    const matchesTx = (block.payload?.transactions || []).some((tx: any) => 
      tx.donor_name.toLowerCase().includes(searchLower)
    );
    return matchesHash || matchesTx;
  });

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
            <p className="text-xs text-slate-400">Gérez le buffer de dons, minez les blocs de transactions solidaires et supervisez l'arbre de Merkle.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3.5 py-2 rounded-xl border border-emerald-500/30">
          <Cpu size={14} className="animate-pulse" /> Nœud Validateur Actif
        </div>
      </div>

      {/* Formulaire d'ajout dans le buffer */}
      <form onSubmit={handleAddDonationToBuffer} className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
          <PlusCircle size={16} /> Ajouter une transaction solidaire au buffer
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
            type="number"
            placeholder="Montant (FCFA)..."
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF]"
          />
          <select 
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none focus:border-[#00E5FF] cursor-pointer"
          >
            <option value="" disabled>Sélectionner un projet...</option>
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-slate-900">
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <button 
          type="submit"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center gap-2"
        >
          <ShieldCheck size={16} /> Enregistrer dans le Buffer
        </button>
      </form>

      {/* SECTION DU BUFFER DE DONS EN ATTENTE */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">Buffer de dons en attente de scellement ({bufferDonations.length} Transactions)</h4>
          <button 
            onClick={handleTriggerRollup}
            disabled={rollingUp || bufferDonations.length === 0}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black text-[10px] uppercase tracking-wider hover:opacity-95 disabled:opacity-40 transition-all cursor-pointer flex items-center gap-1.5"
          >
            {rollingUp ? <RefreshCw className="animate-spin" size={12} /> : <Layers size={12} />}
            Lancer le Cryptographic Rollup
          </button>
        </div>

        {bufferDonations.length === 0 ? (
          <div className="p-6 rounded-2xl bg-black/10 border border-dashed border-white/10 text-center text-xs text-slate-400 font-mono">
            Aucune transaction dans le buffer. Les dons sont synchronisés et la blockchain est à jour.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {bufferDonations.map((don) => (
              <div key={don.id} className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 relative group">
                <button 
                  onClick={() => handleDeleteFromBuffer(don.id)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Supprimer du buffer"
                >
                  <Trash2 size={12} />
                </button>
                <div className="flex justify-between">
                  <span className="text-[10px] font-mono text-slate-400">En attente</span>
                  <span className="text-[10px] font-mono text-amber-400 font-bold">{Number(don.amount).toLocaleString()} FCFA</span>
                </div>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-bold text-white truncate">{don.donor_name}</h5>
                  <p className="text-[9px] text-slate-400 truncate">
                    Projet: {projects.find(p => p.id === don.project_id)?.title || 'Général'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REGISTRE DES BLOCS SCELLÉS */}
      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Registre Global ({filteredBlocks.length} Blocs scellés)</h4>
        
        {/* Barre de recherche */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </span>
          <input 
            type="text"
            placeholder="Filtrer par hash de bloc, Merkle root, donateur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-400 outline-none focus:border-[#00E5FF] font-mono"
          />
        </div>

        <div className="space-y-3">
          {filteredBlocks.map((block) => (
            <div key={block.id} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-[#00E5FF]/40 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                    Bloc #{block.block_index}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Scellé à: {new Date(block.timestamp).toLocaleString()}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Ancré cryptographiquement ✓
                </span>
              </div>

              {/* Détails techniques */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px] font-mono bg-black/30 p-3 rounded-xl border border-white/5">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-bold">Merkle Root</span>
                  <span className="text-[#00E5FF] truncate block max-w-xs">{block.merkle_root}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block font-bold">Hash du Bloc</span>
                  <span className="text-emerald-300 truncate block max-w-xs">{block.block_hash}</span>
                </div>
              </div>

              {/* Transactions incluses */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Transactions incluses dans le lot :</span>
                <div className="flex flex-wrap gap-2">
                  {(block.payload?.transactions || []).map((tx: any, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-mono text-slate-300 flex items-center gap-1.5">
                      <Coins size={10} className="text-amber-400" />
                      <strong>{tx.donor_name}</strong> : {Number(tx.amount).toLocaleString()} FCFA
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}