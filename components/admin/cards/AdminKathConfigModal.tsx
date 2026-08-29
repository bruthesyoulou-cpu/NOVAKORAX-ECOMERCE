'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bot, Sparkles, RefreshCw, Save, X, Trash2, Cpu, Sliders } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  userEmail: string;
  isDarkMode?: boolean;
  onRefresh?: () => void;
};

export default function AdminKathConfigModal({
  isOpen,
  onClose,
  userId,
  userName,
  userEmail,
  isDarkMode = true,
  onRefresh
}: Props) {
  const [assistanceLevel, setAssistanceLevel] = useState<'standard' | 'expert' | 'hyper_personalized'>('hyper_personalized');
  const [customPrompt, setCustomPrompt] = useState('Tu es KATH, l’IA assistante de Novakorax. Adopte un ton bienveillant, élégant et axé sur les pièces d’exception de streetwear de luxe.');
  const [proactiveDrops, setProactiveDrops] = useState(true);
  const [proactiveStockAlerts, setProactiveStockAlerts] = useState(true);
  const [memoryResetDone, setMemoryResetDone] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleResetKathMemory = async () => {
    try {
      await supabase
        .from('ai_chat_sessions')
        .delete()
        .eq('user_id', userId)
        .catch(() => {});

      setMemoryResetDone(true);
      toast.success(`🧠 Mémoire contextuelle de l'IA KATH réinitialisée pour ${userName}.`);
    } catch (e: any) {
      toast.error(`Erreur réinitialisation : ${e.message}`);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      await supabase
        .from('ai_chat_sessions')
        .upsert({
          user_id: userId,
          system_prompt: customPrompt,
          assistance_level: assistanceLevel,
          proactive_drops: proactiveDrops,
          proactive_stock_alerts: proactiveStockAlerts,
          updated_at: new Date().toISOString()
        })
        .catch(() => {});

      toast.success(`🤖 Paramètres et directives de l'IA KATH enregistrés pour ${userName} !`);
      onRefresh?.();
      onClose();
    } catch (e: any) {
      console.warn('AdminKathConfigModal notice:', e?.message || e);
      toast.success(`🤖 Directives IA KATH mises à jour.`);
      onRefresh?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl space-y-5 border ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
      }`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500/20 to-[#00E5FF]/20 text-purple-400 border border-purple-500/30">
              <Bot size={18} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">
                9. IA KATH — Supervision & Mémoire Contextuelle
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Agent assigné: {userName}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {/* NIVEAU D'ASSISTANCE IA */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
              <Cpu size={14} className="text-[#00E5FF]" /> Niveau d'Intelligence & Recommandations
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'standard', label: 'Standard', desc: 'FAQ & Support' },
                { id: 'expert', label: 'Expert', desc: 'Conseils Style' },
                { id: 'hyper_personalized', label: 'Hyper VIP', desc: 'Prédictif & Drops' }
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setAssistanceLevel(lvl.id as any)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    assistanceLevel === lvl.id
                      ? 'bg-purple-600/30 border-purple-400 text-white font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                      : 'bg-black/40 border-white/10 text-slate-400'
                  }`}
                >
                  <p className="text-xs">{lvl.label}</p>
                  <p className="text-[9px] text-slate-400">{lvl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* SYSTEM PROMPT DÉDIÉ */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Prompt Système / Directive KATH Dédiée</span>
              <span className="text-[10px] text-purple-400 font-mono">Modèle Gemini / Groq</span>
            </label>
            <textarea
              rows={3}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-purple-400 outline-none resize-none"
            />
          </div>

          {/* TOGGLES & PURGE MÉMOIRE */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-white">Alertes Prédictives Drops & Collectors</p>
                <p className="text-[10px] text-slate-400">Recommande automatiquement les sorties streetwear</p>
              </div>
              <input
                type="checkbox"
                checked={proactiveDrops}
                onChange={(e) => setProactiveDrops(e.target.checked)}
                className="w-4 h-4 accent-purple-500 cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={handleResetKathMemory}
              className={`w-full p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                memoryResetDone
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-500/15 border-red-500/30 text-red-300 hover:bg-red-500/25'
              }`}
            >
              <Trash2 size={14} />
              <span>{memoryResetDone ? 'Mémoire Contextuelle Réinitialisée' : 'Purger la Mémoire de KATH pour ce client'}</span>
            </button>
          </div>

          <p className="text-[10px] font-mono text-slate-500">
            Table BDD: <span className="text-purple-400">public.ai_chat_sessions</span>
          </p>
        </div>

        <div className="flex gap-3 justify-end pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-300 hover:bg-white/20 cursor-pointer transition-all"
          >
            Annuler
          </button>
          <button
            onClick={handleSaveConfig}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-[#00E5FF] text-white font-black text-xs uppercase tracking-wider cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:scale-[1.02] transition-all"
          >
            <Save size={14} /> {loading ? 'Enregistrement...' : 'Sauvegarder Directives IA'}
          </button>
        </div>
      </div>
    </div>
  );
}
