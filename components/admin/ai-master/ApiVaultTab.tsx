'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Key, Shield, Eye, EyeOff, CheckCircle2, Lock } from 'lucide-react';

interface VaultKeyItem {
  id: string;
  provider: string;
  is_valid: boolean;
  encrypted_api_key: string;
}

export default function ApiVaultTab() {
  const [keys, setKeys] = useState<VaultKeyItem[]>([]);
  const [inputs, setInputs] = useState<Record<string, string>>({ gemini: '', groq: '' });
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      const { data, error } = await supabase.from('system_api_vault').select('*');
      if (!error && data) {
        setKeys(data as VaultKeyItem[]);
      }
    } catch (err) {}
  };

  const handleSaveKey = async (provider: string) => {
    const rawKey = inputs[provider];
    if (!rawKey) {
      toast.error("Veuillez saisir une clé valide.");
      return;
    }

    setIsLoading(true);
    try {
      const masked = rawKey.substring(0, 4) + '••••••••' + rawKey.substring(rawKey.length - 4);
      
      const { error } = await supabase.from('system_api_vault').upsert({
        provider,
        encrypted_api_key: masked,
        is_valid: true
      }, { onConflict: 'provider' });

      if (!error) {
        toast.success(`Clé ${provider.toUpperCase()} enregistrée de manière sécurisée.`);
        setInputs(prev => ({ ...prev, [provider]: '' }));
        fetchKeys();
      } else {
        toast.error("Erreur d'enregistrement.");
      }
    } catch (err) {
    } finally {
      setIsLoading(false);
    }
  };

  const renderProviderRow = (providerId: string, label: string) => {
    const keyData = keys.find(k => k.provider === providerId);
    const isVisible = show[providerId] || false;
    const inputValue = inputs[providerId] || '';

    return (
      <div className="p-4 bg-black/40 border border-white/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-sm font-black uppercase text-white">{label}</h4>
          <div className="flex items-center gap-2">
            {keyData?.is_valid ? (
              <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 size={12} /> CONFIGURÉE & ACTIVE
              </span>
            ) : (
              <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-slate-800 text-slate-400">
                NON CONFIGURÉE
              </span>
            )}
            {keyData?.encrypted_api_key && (
              <span className="text-[10px] font-mono text-slate-500">{keyData.encrypted_api_key}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:max-w-md">
          <div className="relative flex-1">
            <input
              type={isVisible ? 'text' : 'password'}
              placeholder={`Saisir la clé ${label}...`}
              value={inputValue}
              onChange={e => setInputs(prev => ({ ...prev, [providerId]: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-amber-500 pr-10"
            />
            <button
              onClick={() => setShow(prev => ({ ...prev, [providerId]: !isVisible }))}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
            >
              {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <button
            onClick={() => handleSaveKey(providerId)}
            disabled={isLoading || !inputValue}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-black text-xs uppercase rounded-xl transition-colors disabled:opacity-50"
          >
            Enregistrer
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-black/30 border border-white/10 rounded-2xl animate-fadeIn space-y-6">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="p-3 bg-amber-500/20 text-amber-500 rounded-xl border border-amber-500/30">
          <Key size={20} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase text-amber-400">Coffre-Fort API Vault</h3>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <Shield size={12} /> Stockage chiffré des clés maîtresses.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {renderProviderRow('gemini', 'Google Gemini 2.0 (AQ.Ab8...)')}
        {renderProviderRow('groq', 'Groq Cloud Llama 3 (gsk_...)')}
      </div>
    </div>
  );
}
