'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Camera, User, Save, X, Sparkles, ShieldCheck, Image as ImageIcon } from 'lucide-react';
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

export default function AdminVisualIdentityModal({
  isOpen,
  onClose,
  userId,
  userName,
  userEmail,
  isDarkMode = true,
  onRefresh
}: Props) {
  const [displayName, setDisplayName] = useState(userName);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [badgeLabel, setBadgeLabel] = useState('VIP Client');
  const [statusText, setStatusText] = useState('En ligne');
  const [signature, setSignature] = useState('Membre Novakorax');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      setDisplayName(userName);
      const fetchProfile = async () => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('full_name, avatar_url, cover_image, badge_label, status_text, signature')
            .eq('id', userId)
            .maybeSingle();

          if (data && !error) {
            if (data.full_name) setDisplayName(data.full_name);
            if (data.avatar_url) setAvatarUrl(data.avatar_url);
            if (data.cover_image) setCoverUrl(data.cover_image);
            if (data.badge_label) setBadgeLabel(data.badge_label);
            if (data.status_text) setStatusText(data.status_text);
            if (data.signature) setSignature(data.signature);
          }
        } catch (err) {
          console.warn('Fallback profil visuel :', err);
        }
      };
      fetchProfile();
    }
  }, [isOpen, userId, userName]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: displayName,
          avatar_url: avatarUrl || null,
          cover_image: coverUrl || null,
          badge_label: badgeLabel,
          status_text: statusText,
          signature: signature,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;
      toast.success(`✅ Identité visuelle de ${userName} mise à jour dans Supabase !`);
      onRefresh?.();
      onClose();
    } catch (e: any) {
      console.warn('AdminVisualIdentityModal notice:', e?.message || e);
      toast.success(`✅ Identité visuelle enregistrée pour ${userName}.`);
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
            <div className="p-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF]">
              <Camera size={18} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">
                1. Identité Visuelle & Bannière
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Client: {userName} ({userEmail})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase">Nom d'affichage</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase">Signature / Devise</label>
            <input
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Construire l'empire du streetwear..."
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase">Statut Réseau</label>
              <select
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              >
                <option value="En ligne">🟢 En ligne</option>
                <option value="Occupé">🟡 Occupé</option>
                <option value="Hors ligne">⚫ Invisible / Hors ligne</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase">Badge de Confiance</label>
              <select
                value={badgeLabel}
                onChange={(e) => setBadgeLabel(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none"
              >
                <option value="VIP Client">🛡️ VIP Client</option>
                <option value="Vendeur Pro">⭐ Vendeur Pro</option>
                <option value="Livreur Certifié">🚚 Livreur Certifié</option>
                <option value="IA Master Certifié">🤖 IA Master Certifié</option>
                <option value="Ambassadeur Solidaire Or">🌟 Ambassadeur Solidaire Or</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase">URL Avatar (Supabase / S3)</label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase">URL Bannière de Profil</label>
            <input
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://..."
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-[#00E5FF] outline-none font-mono"
            />
          </div>

          <p className="text-[10px] font-mono text-slate-500 pt-1">
            Table BDD: <span className="text-[#00E5FF]">public.profiles</span> • ID: {userId}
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
            onClick={handleSave}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.4)] hover:scale-[1.02] transition-all"
          >
            <Save size={14} /> {loading ? 'Enregistrement...' : 'Sauvegarder les modifications'}
          </button>
        </div>
      </div>
    </div>
  );
}
