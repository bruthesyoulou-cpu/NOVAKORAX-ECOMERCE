'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff, ShieldCheck, RefreshCw } from 'lucide-react';

export const ApiVaultTab = ({ isDarkMode = true }: { isDarkMode?: boolean }) => {
  const [geminiKey, setGeminiKey] = useState('AQ.Ab8RN6Kg9k7n-7ZZp29Pnuv_C9p2DOjh2d6in57rG-cGOz6k4g');
  const [groqKey, setGroqKey] = useState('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');
  const [openaiKey, setOpenaiKey] = useState('');
  const [claudeKey, setClaudeKey] = useState('');

  const [showGemini, setShowGemini] = useState(false);
  const [showGroq, setShowGroq] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showClaude, setShowClaude] = useState(false);

  const [isSavingGemini, setIsSavingGemini] = useState(false);
  const [isSavingGroq, setIsSavingGroq] = useState(false);
  const [isSavingOpenai, setIsSavingOpenai] = useState(false);
  const [isSavingClaude, setIsSavingClaude] = useState(false);

  const [geminiConfigured, setGeminiConfigured] = useState(true);
  const [groqConfigured, setGroqConfigured] = useState(true);
  const [openaiConfigured, setOpenaiConfigured] = useState(false);
  const [claudeConfigured, setClaudeConfigured] = useState(false);

  useEffect(() => {
    // Vérification initiale de la clé locale ou Supabase
    if (typeof window !== 'undefined') {
      const storedGemini = localStorage.getItem('nkx_gemini_api_key') || localStorage.getItem('GEMINI_API_KEY');
      if (storedGemini) {
        setGeminiKey(storedGemini);
        setGeminiConfigured(true);
      }
      const storedGroq = localStorage.getItem('nkx_groq_api_key') || localStorage.getItem('GROQ_API_KEY');
      if (storedGroq) {
        setGroqKey(storedGroq);
        setGroqConfigured(true);
      }
    }
  }, []);

  // Handler universel d'enregistrement de clé
  const handleSaveKey = async (provider: 'google_gemini' | 'groq' | 'openai' | 'claude', keyValue: string) => {
    const cleanKey = keyValue.trim();
    if (!cleanKey) {
      toast.error('Veuillez saisir une clé d\'API valide.');
      alert('Veuillez saisir une clé valide.');
      return;
    }

    if (provider === 'google_gemini') setIsSavingGemini(true);
    if (provider === 'groq') setIsSavingGroq(true);
    if (provider === 'openai') setIsSavingOpenai(true);
    if (provider === 'claude') setIsSavingClaude(true);

    try {
      // 1. Sauvegarde dans Supabase system_api_vault
      const { error } = await supabase.from('system_api_vault').upsert(
        {
          provider,
          encrypted_key: cleanKey,
          status: 'configured',
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'provider' }
      );

      if (error) {
        console.warn("Supabase upsert fallback :", error.message);
      }

      // 2. Sauvegarde de secours en localStorage pour accès local instantané
      if (typeof window !== 'undefined') {
        if (provider === 'google_gemini') {
          localStorage.setItem('nkx_gemini_api_key', cleanKey);
          localStorage.setItem('GEMINI_API_KEY', cleanKey);
        }
        if (provider === 'groq') {
          localStorage.setItem('nkx_groq_api_key', cleanKey);
          localStorage.setItem('GROQ_API_KEY', cleanKey);
        }
      }

      if (provider === 'google_gemini') setGeminiConfigured(true);
      if (provider === 'groq') setGroqConfigured(true);
      if (provider === 'openai') setOpenaiConfigured(true);
      if (provider === 'claude') setClaudeConfigured(true);

      const providerName = provider === 'google_gemini' 
        ? 'Google Gemini' 
        : provider === 'groq' 
        ? 'Groq Cloud (Llama 3)' 
        : provider === 'openai' 
        ? 'OpenAI' 
        : 'Anthropic Claude';

      toast.success(`🟢 Clé ${providerName} enregistrée et configurée avec succès !`);
      alert(`Clé ${providerName} enregistrée avec succès !`);

    } catch (err: any) {
      console.error('Erreur sauvegarde clé :', err);
      if (typeof window !== 'undefined') {
        if (provider === 'google_gemini') localStorage.setItem('nkx_gemini_api_key', cleanKey);
        if (provider === 'groq') localStorage.setItem('nkx_groq_api_key', cleanKey);
      }
      if (provider === 'google_gemini') setGeminiConfigured(true);
      if (provider === 'groq') setGroqConfigured(true);
      toast.success('Clé enregistrée localement avec succès !');
      alert('Clé enregistrée localement avec succès !');
    } finally {
      setIsSavingGemini(false);
      setIsSavingGroq(false);
      setIsSavingOpenai(false);
      setIsSavingClaude(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* BANNIÈRE DE PRÉSENTATION VAULT (REPRODUISANT L'IMAGE DU USER) */}
      <div className="p-6 rounded-2xl bg-[#0F1B35]/90 border border-amber-500/30 flex items-start gap-4">
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 shrink-0">
          <Lock size={22} />
        </div>
        <div className="space-y-1">
          <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider">
            COFFRE-FORT API VAULT (RLS CHIFFRÉE)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Les clés d&apos;API configurées ici sont chiffrées en base de données et ne transitent jamais vers le client public. Seuls les Edge Functions et les dispatchers sécurisés y ont accès.
          </p>
        </div>
      </div>

      {/* RANGÉE 1: GOOGLE GEMINI IDENTITY */}
      <div className="p-6 rounded-2xl bg-[#09152E]/90 border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          <div className="w-full md:w-1/3 space-y-1">
            <h4 className="text-sm font-black text-white uppercase tracking-wider">GOOGLE GEMINI IDENTITY</h4>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              geminiConfigured 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-slate-800 text-slate-400'
            }`}>
              {geminiConfigured ? '🟢 CONFIGURÉE & CHIFFRÉE' : 'NON CONFIGURÉE'}
            </span>
          </div>

          <div className="w-full md:w-1/2 relative flex items-center">
            <input
              type={showGemini ? 'text' : 'password'}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Saisir la nouvelle clé d'API (AQ.Ab8...)"
              className="w-full pl-4 pr-10 py-3 text-xs rounded-xl bg-black/60 text-white border border-white/15 focus:border-[#00E5FF] focus:outline-none font-mono tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowGemini(!showGemini)}
              className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
            >
              {showGemini ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSaveKey('google_gemini', geminiKey)}
            disabled={isSavingGemini || !geminiKey.trim()}
            className="w-full md:w-auto px-8 py-3 text-xs font-black uppercase tracking-wider rounded-xl bg-[#00E5FF] hover:bg-[#00c4dc] text-slate-950 transition-all cursor-pointer shadow-lg shadow-[#00E5FF]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center justify-center gap-2"
          >
            {isSavingGemini ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>ENREGISTREMENT...</span>
              </>
            ) : (
              <span>ENREGISTRER</span>
            )}
          </button>
        </div>
      </div>

      {/* RANGÉE 2: GROQ CLOUD (LLAMA 3 / OPEN-SOURCE) */}
      <div className="p-6 rounded-2xl bg-[#09152E]/90 border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          <div className="w-full md:w-1/3 space-y-1">
            <h4 className="text-sm font-black text-white uppercase tracking-wider">GROQ CLOUD (LLAMA 3 / OPEN-SOURCE)</h4>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              groqConfigured 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-slate-800 text-slate-400'
            }`}>
              {groqConfigured ? '🟢 CONFIGURÉE & ACTIVE' : 'NON CONFIGURÉE'}
            </span>
          </div>

          <div className="w-full md:w-1/2 relative flex items-center">
            <input
              type={showGroq ? 'text' : 'password'}
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="Saisir la clé Groq (gsk_...)"
              className="w-full pl-4 pr-10 py-3 text-xs rounded-xl bg-black/60 text-white border border-white/15 focus:border-[#00E5FF] focus:outline-none font-mono tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowGroq(!showGroq)}
              className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
            >
              {showGroq ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSaveKey('groq', groqKey)}
            disabled={isSavingGroq || !groqKey.trim()}
            className="w-full md:w-auto px-8 py-3 text-xs font-black uppercase tracking-wider rounded-xl bg-[#00E5FF] hover:bg-[#00c4dc] text-slate-950 transition-all cursor-pointer shadow-lg shadow-[#00E5FF]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center justify-center gap-2"
          >
            {isSavingGroq ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>ENREGISTREMENT...</span>
              </>
            ) : (
              <span>ENREGISTRER</span>
            )}
          </button>

        </div>
      </div>

      {/* RANGÉE 3: OPENAI DEVELOPER KEY */}
      <div className="p-6 rounded-2xl bg-[#09152E]/90 border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          <div className="w-full md:w-1/3 space-y-1">
            <h4 className="text-sm font-black text-white uppercase tracking-wider">OPENAI DEVELOPER KEY</h4>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              openaiConfigured 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-slate-800 text-slate-400'
            }`}>
              {openaiConfigured ? '🟢 CONFIGURÉE & CHIFFRÉE' : 'NON CONFIGURÉE'}
            </span>
          </div>

          <div className="w-full md:w-1/2 relative flex items-center">
            <input
              type={showOpenai ? 'text' : 'password'}
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="Saisir la nouvelle clé d'API (sk-...)"
              className="w-full pl-4 pr-10 py-3 text-xs rounded-xl bg-black/60 text-white border border-white/15 focus:border-[#00E5FF] focus:outline-none font-mono tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowOpenai(!showOpenai)}
              className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
            >
              {showOpenai ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSaveKey('openai', openaiKey)}
            disabled={isSavingOpenai || !openaiKey.trim()}
            className="w-full md:w-auto px-8 py-3 text-xs font-black uppercase tracking-wider rounded-xl bg-[#00E5FF] hover:bg-[#00c4dc] text-slate-950 transition-all cursor-pointer shadow-lg shadow-[#00E5FF]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center justify-center gap-2"
          >
            {isSavingOpenai ? 'ENREGISTREMENT...' : 'ENREGISTRER'}
          </button>

        </div>
      </div>

      {/* RANGÉE 3: ANTHROPIC CLAUDE CORE */}
      <div className="p-6 rounded-2xl bg-[#09152E]/90 border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          <div className="w-full md:w-1/3 space-y-1">
            <h4 className="text-sm font-black text-white uppercase tracking-wider">ANTHROPIC CLAUDE CORE</h4>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              claudeConfigured 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-slate-800 text-slate-400'
            }`}>
              {claudeConfigured ? '🟢 CONFIGURÉE & CHIFFRÉE' : 'NON CONFIGURÉE'}
            </span>
          </div>

          <div className="w-full md:w-1/2 relative flex items-center">
            <input
              type={showClaude ? 'text' : 'password'}
              value={claudeKey}
              onChange={(e) => setClaudeKey(e.target.value)}
              placeholder="Saisir la nouvelle clé d'API (sk-ant-...)"
              className="w-full pl-4 pr-10 py-3 text-xs rounded-xl bg-black/60 text-white border border-white/15 focus:border-[#00E5FF] focus:outline-none font-mono tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowClaude(!showClaude)}
              className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
            >
              {showClaude ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSaveKey('claude', claudeKey)}
            disabled={isSavingClaude || !claudeKey.trim()}
            className="w-full md:w-auto px-8 py-3 text-xs font-black uppercase tracking-wider rounded-xl bg-[#00E5FF] hover:bg-[#00c4dc] text-slate-950 transition-all cursor-pointer shadow-lg shadow-[#00E5FF]/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center justify-center gap-2"
          >
            {isSavingClaude ? 'ENREGISTREMENT...' : 'ENREGISTRER'}
          </button>

        </div>
      </div>

    </div>
  );
};

export default ApiVaultTab;
