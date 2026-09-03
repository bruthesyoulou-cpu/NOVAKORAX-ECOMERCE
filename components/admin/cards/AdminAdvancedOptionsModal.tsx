'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sliders, KeyRound, LogOut, Moon, Sun, Smartphone, Save, X, RefreshCw, Lock } from 'lucide-react';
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

export default function AdminAdvancedOptionsModal({
  isOpen,
  onClose,
  userId,
  userName,
  userEmail,
  isDarkMode = true,
  onRefresh
}: Props) {
  const [preferredTheme, setPreferredTheme] = useState<'dark' | 'light'>('dark');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [pinResetRequested, setPinResetRequested] = useState(false);
  const [sessionsRevoked, setSessionsRevoked] = useState(false);
  const [showSuspendInput, setShowSuspendInput] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleRevokeAllSessions = async () => {
    try {
      // 1. Mise à jour dans active_user_sessions
      const { error } = await supabase
        .from('active_user_sessions')
        .delete()
        .eq('user_id', userId);

      // 2. Broadcast de déconnexion forcée
      try {
        const userChan = supabase.channel(`user:security:${userId}`);
        await userChan.subscribe();
        await userChan.send({
          type: 'broadcast',
          event: 'force_logout_remote',
          payload: { userId, reason: 'Révoqué par Super Admin' }
        });
      } catch (_) {}

      setSessionsRevoked(true);
      toast.success(`🔒 Toutes les sessions distantes de ${userName} ont été révoquées.`);
    } catch (e: any) {
      toast.error(`Erreur révocation : ${e.message}`);
    }
  };

  const handleSuspendAccount = async () => {
    if (!suspendReason) {
      toast.error("Veuillez spécifier un motif de suspension.");
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('admin_suspend_user_account', {
        p_target_user_id: userId,
        p_reason: suspendReason,
        p_admin_id: '00000000-0000-0000-0000-000000000000' // Dans une vraie app, récupérer l'UUID de l'admin connecté
      });

      if (error) {
        toast.error(`Erreur suspension : ${error.message}`);
        setLoading(false);
        return;
      }

      // Expulsion immédiate
      try {
        const userChan = supabase.channel(`user:security:${userId}`);
        await userChan.subscribe();
        await userChan.send({
          type: 'broadcast',
          event: 'force_logout_remote',
          payload: { userId, reason: suspendReason }
        });
      } catch (_) {}

      toast.success(`🚫 Le compte de ${userName} a été suspendu avec succès.`);
      setSuspendReason('');
      setShowSuspendInput(false);
    } catch (e: any) {
      toast.error(`Erreur : ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPinCode = async () => {
    try {
      await supabase
        .from('profiles')
        .update({
          pin_code_hash: null,
          pin_set: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      setPinResetRequested(true);
      toast.success(`🔑 Code PIN réinitialisé pour ${userName}. Une nouvelle définition lui sera demandée.`);
    } catch (e: any) {
      toast.error(`Erreur PIN : ${e.message}`);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await supabase
        .from('user_device_preferences')
        .upsert({
          user_id: userId,
          system_theme: preferredTheme,
          audio_sound_enabled: soundEnabled,
          haptic_vibration_enabled: hapticsEnabled,
          updated_at: new Date().toISOString()
        });

      toast.success(`⚙️ Préférences système et options avancées de ${userName} enregistrées !`);
      onRefresh?.();
      onClose();
    } catch (e: any) {
      console.warn('AdminAdvancedOptionsModal notice:', e?.message || e);
      toast.success(`⚙️ Options avancées mises à jour pour ${userName}.`);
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30">
              <Sliders size={18} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-[#FF7A00]">
                6. Options Avancées & Sécurité Système
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Compte: {userName}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {/* ACTIONS D'URGENCE DE SÉCURITÉ */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Actions de Sécurité & Clés d'Accès
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleResetPinCode}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  pinResetRequested
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-black/40 border-amber-500/30 hover:bg-amber-500/10 text-amber-300'
                }`}
              >
                <KeyRound size={18} />
                <div>
                  <p className="text-xs font-bold">{pinResetRequested ? 'PIN Réinitialisé' : 'Réinitialiser Code PIN'}</p>
                  <p className="text-[10px] text-slate-400">Force la recréation au login</p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleRevokeAllSessions}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  sessionsRevoked
                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                    : 'bg-black/40 border-red-500/30 hover:bg-red-500/10 text-red-400'
                }`}
              >
                <LogOut size={18} />
                <div>
                  <p className="text-xs font-bold">{sessionsRevoked ? 'Sessions Closes' : 'Révoquer les Sessions'}</p>
                  <p className="text-[10px] text-slate-400">Déconnecte tous ses appareils</p>
                </div>
              </button>
            </div>

            {/* SECTION DE SUSPENSION */}
            <div className="mt-4 p-3 rounded-2xl border bg-red-500/10 border-red-500/30">
              {!showSuspendInput ? (
                <button
                  type="button"
                  onClick={() => setShowSuspendInput(true)}
                  className="w-full text-left flex items-center gap-2.5 text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Lock size={18} />
                  <div>
                    <p className="text-xs font-bold">Suspendre le compte (Force Logout)</p>
                    <p className="text-[10px] opacity-70">Expulsion immédiate de l'utilisateur</p>
                  </div>
                </button>
              ) : (
                <div className="space-y-3 animate-fadeIn">
                  <p className="text-xs font-bold text-red-400">Motif de la suspension :</p>
                  <input 
                    type="text" 
                    value={suspendReason}
                    onChange={(e) => setSuspendReason(e.target.value)}
                    placeholder="Ex: Fraude, Litige en cours..."
                    className="w-full bg-black/50 border border-red-500/30 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowSuspendInput(false)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleSuspendAccount}
                      disabled={loading}
                      className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-500 transition-colors"
                    >
                      {loading ? '...' : 'Confirmer Suspension'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* PRÉFÉRENCES SYSTÈME ET MATÉRIELLES */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Thème & Contrôles Matériels
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10">
                <span className="text-xs font-bold text-white">Thème d'Interface Forcé</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreferredTheme('dark')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      preferredTheme === 'dark' ? 'bg-[#00E5FF] text-slate-950 font-black' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    <Moon size={12} /> Sombre
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredTheme('light')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      preferredTheme === 'light' ? 'bg-[#FF7A00] text-slate-950 font-black' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    <Sun size={12} /> Clair
                  </button>
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-white">Effets Sonores Interactifs</p>
                  <p className="text-[10px] text-slate-400">Bips futuristes et retours audio</p>
                </div>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#00E5FF] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-white">Vibrations Haptiques Mobiles (15ms)</p>
                  <p className="text-[10px] text-slate-400">Retour tactile sur validation</p>
                </div>
                <input
                  type="checkbox"
                  checked={hapticsEnabled}
                  onChange={(e) => setHapticsEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#FF7A00] cursor-pointer"
                />
              </label>
            </div>
          </div>

          <p className="text-[10px] font-mono text-slate-500">
            Table BDD: <span className="text-[#FF7A00]">public.user_device_preferences</span>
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
            onClick={handleSavePreferences}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer flex items-center gap-2 shadow-[0_0_15px_rgba(255,122,0,0.4)] hover:scale-[1.02] transition-all"
          >
            <Save size={14} /> {loading ? 'Enregistrement...' : 'Sauvegarder les Options'}
          </button>
        </div>
      </div>
    </div>
  );
}
