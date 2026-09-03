'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Key, Plus, Trash2, Copy, Shield, RefreshCw } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type ApiKeysTabProps = {
  isDarkMode: boolean;
};

export default function ApiKeysTab({ isDarkMode }: ApiKeysTabProps) {
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUserId(data.user.id);
        fetchApiKeys(data.user.id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  const fetchApiKeys = async (uid: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_api_keys')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setApiKeys(data || []);
    } catch (err: any) {
      toast.error(`Erreur de chargement: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim() || !userId) return;

    try {
      // Génération locale d'un token simulé
      const token = `nkx_live_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
      
      const { data, error } = await supabase
        .from('user_api_keys')
        .insert({
          user_id: userId,
          name: newKeyName,
          token_hash: token,
          scopes: ['read', 'write']
        })
        .select('*')
        .single();

      if (error) throw error;

      setApiKeys([data, ...apiKeys]);
      setNewKeyName('');
      toast.success("Nouvelle clé API générée avec succès dans la base de données !");
    } catch (err: any) {
      toast.error(`Erreur création: ${err.message}`);
    }
  };

  const handleCopy = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    toast.success("Clé API copiée dans le presse-papier !");
  };

  const handleDelete = async (id: string, name: string) => {
    if (!userId) return;
    toast.loading("Révocation de la clé API...");
    try {
      const { error } = await supabase
        .from('user_api_keys')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;
      toast.dismiss();
      setApiKeys(apiKeys.filter(k => k.id !== id));
      toast.info(`Clé API '${name}' révoquée et supprimée de la base.`);
    } catch (err: any) {
      toast.dismiss();
      toast.error(`Erreur révocation: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 ${
        isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Key size={20} /> Clés API & Intégrations Développeur
            </h3>
            <p className="text-xs text-slate-400 mt-1">Générez et gérez vos clés d'accès sécurisées pour l'API Novakorax (user_api_keys).</p>
          </div>
        </div>

        {/* Formulaire de génération */}
        <form onSubmit={handleGenerateKey} className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Nom de l'application ou du service tiers..."
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
            required
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)] flex items-center justify-center gap-1.5"
          >
            <Plus size={16} /> Générer une clé API
          </button>
        </form>

        {/* Liste des clés */}
        {loading ? (
          <div className="flex justify-center items-center py-6 text-[#00E5FF]">
            <RefreshCw className="animate-spin" size={20} />
          </div>
        ) : (
          <div className="space-y-3">
            {apiKeys.length === 0 ? (
              <p className="text-center text-xs text-slate-500 py-4 font-mono">Aucune clé API active.</p>
            ) : apiKeys.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all">
                <div className="space-y-1 font-mono">
                  <div className="flex items-center gap-3">
                    <h4 className="text-sm font-bold text-white font-sans">{item.name}</h4>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                      {item.scopes?.join(', ') || 'Lecture / Écriture'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="bg-white/10 px-2 py-1 rounded text-white">{item.token_hash}</span>
                    <span>• Créée le {new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(item.token_hash)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#00E5FF] transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Copy size={14} /> Copier
                  </button>
                  <button
                    onClick={() => handleDelete(item.id, item.name)}
                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all cursor-pointer"
                    title="Révoquer la clé"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}